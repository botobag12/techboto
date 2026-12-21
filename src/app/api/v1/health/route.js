export async function GET(){return Response.json({ok:true,focus:"smart-home",version:"v1"},{headers:{"cache-control":"public, s-maxage=3600, stale-while-revalidate=86400"}});}
