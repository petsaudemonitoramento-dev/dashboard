/** Navigation only: documentary coverage is not evidence of official C3 achievement. */
type Destination = {area:"consultas"|"exames"|"vacinas";id:string;trimester?:1|3};
const destinations:Record<string,Destination>={
 A:{area:"consultas",id:"c3-consultas-ate12"},
 B:{area:"consultas",id:"c3-consultas-prenatal"},
 C:{area:"consultas",id:"c3-medicoes-pressao"},
 D:{area:"consultas",id:"c3-medicoes-peso-altura"},
 E:{area:"consultas",id:"c3-visitas-prenatal"},
 F:{area:"vacinas",id:"pend-vacina-dtpa"},
 G:{area:"exames",id:"c3-exames",trimester:1},
 H:{area:"exames",id:"c3-exames",trimester:3},
 I:{area:"consultas",id:"c3-consultas-puerperio"},
 J:{area:"consultas",id:"c3-visitas-puerperio"},
 K:{area:"consultas",id:"c3-odontologia"},
};
export function c3Destination(code:string):Destination|undefined{
 return Object.prototype.hasOwnProperty.call(destinations,code)?destinations[code]:undefined;
}
