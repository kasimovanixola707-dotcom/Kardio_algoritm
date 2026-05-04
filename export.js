function downloadFile(filename,content,type='text/html;charset=utf-8'){const blob=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},100)}
function csvEscape(v){return '"'+String(v??'').replace(/"/g,'""')+'"'}
function exportWord(filename,title,htmlBody){downloadFile(filename,`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title}</title></head><body><h1>${title}</h1>${htmlBody}</body></html>`,'application/msword;charset=utf-8')}
function exportExcel(filename,tableHtml){downloadFile(filename,`<html><head><meta charset="UTF-8"></head><body>${tableHtml}</body></html>`,'application/vnd.ms-excel;charset=utf-8')}
function exportCsv(filename,rows){downloadFile(filename,rows.map(r=>r.map(csvEscape).join(',')).join('\n'),'text/csv;charset=utf-8')}
