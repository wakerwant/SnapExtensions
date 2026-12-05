(()=>{
    if(self.window){
        function decodePacket(packet){
            let packetObjects = packet;
            while(packetObjects.find(v=>v.constructor === Object)){
                for(let i = 0; i < packetObjects.length; i++){
                    let packet = packetObjects[i];
                    let object = packet.constructor !== Object ? packet
                        : packet.species === 'list' ? new List([])
                        : Object.assign(new self[packet.species](packet.constructData),packet.objectData);
                    if (object instanceof List){
                        object.___p_data = packet.data;
                    }
                }
            }
            for(let i = 0; i < packetObjects[i]; i++){
                let object = packetObjects[i];
                if(object.constructor === List){
                    let packet = object.___p_data;
                    object.contents = [];
                    for(let j = 0; j < packet.data.length; j++){
                        let data = packetObjects[packet.data[j]];
                        object.contents.push(data);
                    }
                }
            }
            return packetObjects[0];
        }
        self.onmessage = e=>{
            let data = e.data[0];
            switch(data.type){
                case 'broadcast':
                    new Process(null,ide.stage,()=>{},false).doBroadcast(data.message,new List([
                        ['all'],
                        decodePacket(data.payload)
                    ]));
                    break;
            }
        }
    }
    class WorkerADT extends ADT{
        worker = new Worker('https://wakerwant.github.io/Snap/worker.js');
        constructor(xml){
            this.worker.postMessage([{
                type:'load',
                payload:xml
            }]);
            this.broadcast('start_worker','');
        }
        terminate(){
            worker.terminate();
        }
        __package(data){
            let packetArray = [];
            let objectArray = [data];
            let done = false;
            while(!done){
                done = true;
                for(let i = 0; i < objectArray.length; i++){
                    let object = objectArray[i];
                    if(object instanceof List)
                    for(let v of object.itemsArray()){
                        let idx = objectArray.indexOf(v);
                        if(idx === -1){
                            done=false;
                            objectArray.push(v);
                        }
                    }
                }
            }
            for(let i = 0; i < objectArray.length; i++){
                let object = objectArray[i];
                packetArray.push(
                    object instanceof List
                        ? (object?.transmit?.()??{
                                species:'list',
                                data:object.itemsArray().map(v=>objectArray.indexOf(v))
                            })
                        : object
                )
            }
            return packetArray;
        }
        broadcast(name,data){
            this.worker.postMessage([{
                type:'load',
                message:name,
                payload:this.__package(data)
            }]);
        }
    }
    SnapExtensions.primitives.set(
        'thread_broadcast(message,data?)',
        function(name,data=''){
            self.postMessage({type:'broadcast',message:name,payload:broadcastPackage(data)});
        }
    )
    SnapExtensions.primitives.set(
        'thread_new(xml)',
        function(xml){
            return new WorkerADT(xml);
        }
    )
    self.WorkerADT = WorkerADT;
})()
