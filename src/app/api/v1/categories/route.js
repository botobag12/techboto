import {SMART_HOME_TYPES,ECOSYSTEMS} from "@/lib/smart-home";
export async function GET(){return Response.json({categories:SMART_HOME_TYPES.map(([slug,name,description])=>({slug,name,description,href:`/categories/smart-home?type=${slug}`})),ecosystems:ECOSYSTEMS});}
