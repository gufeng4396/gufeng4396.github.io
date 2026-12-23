export function formatDateToYYYYMMDD(date: Date): string {
 const parts = new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
 return ["year","month","day"].map(key=>parts.find(p=>p.type===key)?.value).join("-");
}
