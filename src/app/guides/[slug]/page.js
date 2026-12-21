import {notFound} from "next/navigation";
export const metadata={title:"Not found",robots:{index:false,follow:false}};
export function generateStaticParams(){return [];}
/** Editorial removed in Smart Home restructure until new approved content. */
export default function Removed(){notFound();}
