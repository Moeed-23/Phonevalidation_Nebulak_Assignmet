// eslint-disable-next-line no-unused-vars
export function prettyJSON(obj) { try { return JSON.stringify(obj, null, 2); } catch (e) { return String(obj); } }
