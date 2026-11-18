import {createKit} from './kit.js';
import {earlyModel} from './early-models.js';
import {electronicModel} from './electronic-models.js';
import {modernModel} from './modern-models.js';
import {frontierModel} from './frontier-models.js';
export function buildExhibit(room){
 const k=createKit();
 if(![earlyModel,electronicModel,modernModel,frontierModel].some(build=>build(room,k))){k.dispose();throw new Error('Missing explicit model for '+room.id);}
 k.root.name=room.id;
 return k;
}
