import type {CSSProperties} from "react";
export default function DisplayHeading({title,className="",style}:{title:string;className?:string;style?:CSSProperties}){
 const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+(title===title.toUpperCase()?"-upper":"-mixed")+(title.includes("’")?"-curly":title.includes("\u0027")?"-straight":"");
 return <img className={"pls-display-outline "+className} style={style} src={"/typography/r08/"+slug+".svg"} alt={title} data-display-source="after-regular-otf"/>;
}
