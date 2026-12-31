
const codes='ZH BE LU UR SZ OW NW GL ZG FR SO BS BL SH AR AI SG GR AG TG TI VD VS NE GE JU'.split(' ')
const geography=Object.fromEntries(['Zürich','Bern',...trips.map(row=>row[0])].map((name,i)=>{
 const x=6+64*(i%7)+(i>=21?64:0), y=6+55*Math.floor(i/7)
 return [name,{x,y,code:codes[i],d:'M'+x+' '+y+'h58v48h-58Z'}]
}))
