const paths:Record<string,string>={
 '地球公轉':'<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="12" ry="3.5" transform="rotate(-32 12 12)"/>',
 '地軸傾斜':'<circle cx="12" cy="12" r="8"/><path d="M7 22 17 2M5 9l14 6"/>',
 '陽光實驗':'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 '南北半球':'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18"/>',
 '四季實驗室':'<path d="M8 3h8m-6 0v6l-6 10q-1 2 2 2h12q3 0 2-2L14 9V3M8 14q2-1 4 0t4 0"/>',
 play:'<path d="M7 4.5Q7 3 9 4l12 7q1.5 1 0 2L9 20q-2 1-2-.5Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4.5"/>',
 audio:'<path d="M3 9v6h4l5 4V5L7 9ZM16 8q3 4 0 8M19 5q6 7 0 14"/>',
 mute:'<path d="M2 9v6h4l5 4V5L6 9ZM16 9l6 6m0-6-6 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3h.01"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 exit:'<path d="M9 4v5H4m16 0h-5V4M9 20v-5H4m16 0h-5v5"/>',
 next:'<path d="M4 12h16m-6-6 6 6-6 6" stroke-width="2.5"/>',
 reset:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
 0:'<g stroke="none" fill="#ff9ace">'+Array.from({length:5},(_,i)=>'<ellipse cx="12" cy="6" rx="4.6" ry="5.5" transform="rotate('+i*72+' 12 12)"/>').join('')+'<circle cx="12" cy="12" r="3" fill="#fff298"/></g>',
 1:'<path d="M4 18Q-1 5 14 5Q19 5 22 2Q23 23 6 20" fill="#6dea9b" stroke="none"/><path d="M2 22 16 10" stroke="#24aa70"/>',
 2:'<path d="M3 17Q0 7 10 7Q16 6 17 1Q26 12 17 19Q10 24 5 19" fill="#ffa24b" stroke="none"/><path d="M2 22 15 10" stroke="#dc5b26"/>',
 3:'<g stroke="#84e3ff">'+[0,60,120].map(i=>'<path d="M12 1v22M9 3l3 3 3-3M9 21l3-3 3 3" transform="rotate('+i+' 12 12)"/>').join('')+'</g>'
}
export const icon=(name:string|number)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
