export const onRequestGet = () => Response.json({status: "ok"}, {headers: {"Cache-Control": "no-store"}})
