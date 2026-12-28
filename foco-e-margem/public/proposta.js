/* Foco & Margem · A proposta é criada no dispositivo a partir de campos públicos. */
(function(root){
  'use strict';
  const node = typeof module==='object' && module.exports;
  const F = node ? require('./calculo.js') : root.FocoMargem;
  const limpar = s => String(s ?? '').normalize('NFC').replace(/\s+/gu,' ').trim();
  function duracao(centesimos) {
    const min = Math.round(centesimos*60/100);
    const h = Math.floor(min/60);
    return [h ? h+(h===1?' hora':' horas') : '', min%60 ? min%60+' min' : ''].filter(Boolean).join(' e ');
  }
  function criar(dados, data=new Date().toLocaleDateString('pt-BR')) {
    const r = F.calcular(dados);
    if (!r.ok || !r.preco || !limpar(dados.nome) || (r.album.modo!=='sem' && !r.album.custo))
      throw new Error('Confira o serviço e os valores do orçamento.');
    const p=dados.comercial || {};
    // Não propagar nenhuma informação do cálculo além do tempo de captação e dos preços finais.
    return {
      data, nome:limpar(dados.nome), descricao:limpar(dados.descricao),
      marca:limpar(p.marca), cliente:limpar(p.cliente), contato:limpar(p.contato), validade:limpar(p.validade),
      cobertura:limpar(p.cobertura) || duracao(r.v.captacao),
      prazo:limpar(p.prazo), entrega:limpar(p.entrega), pagamento:limpar(p.pagamento),
      condicoes:limpar(p.condicoes), album:r.album.modo==='sem'?'':limpar(p.itemAlbum),
      precos:F.linhasCliente(r).map(([k,v])=>[k,F.moeda(v)])
    };
  }

  const nomeAlbum=m=>m.precos.length>1?'Álbum opcional':'Álbum incluído';
  function mensagem(m) {
    const linha=(nome,s)=>s?'*'+nome+'*\n'+s:'';
    return [
      'Olá'+(m.cliente?', '+m.cliente:'')+'! Tudo bem?\nSegue a proposta que preparei para você.',
      ['*'+m.nome+'*',m.descricao,m.album?nomeAlbum(m)+' · '+m.album:''].filter(Boolean).join('\n'),
      linha('Tempo de cobertura',m.cobertura),linha('Prazo de entrega do material',m.prazo),
      linha('Forma de entrega',m.entrega),
      m.precos.map(([k,v])=>'*'+k+'*  '+v).join('\n'),
      linha('Forma de pagamento',[m.pagamento,m.condicoes].filter(Boolean).join('\n')),
      linha('Validade da proposta',m.validade),
      'Se quiser tirar alguma dúvida ou consultar uma data, é só me chamar.',
      [m.marca,m.contato].filter(Boolean).join('\n')
    ].filter(Boolean).join('\n\n');
  }

  // Medidas tipográficas dos tipos padrão do PDF, em milésimos de unidade.
  const larguras={"Helvetica":[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,761,222,556,333,1000,556,556,333,1000,667,333,1000,761,611,761,761,222,222,333,333,350,556,1000,333,1000,500,333,944,761,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],"Helvetica-Bold":[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,761,278,556,500,1000,556,556,333,1000,667,333,1000,761,611,761,761,278,278,500,500,350,556,1000,333,1000,556,333,944,761,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],"Times-Roman":[250,333,408,500,500,833,778,180,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541,761,500,761,333,500,444,1000,500,500,333,1000,556,333,889,761,611,761,761,333,333,444,444,350,500,1000,333,980,389,333,722,761,444,722,250,333,500,500,500,500,200,500,333,760,276,500,564,333,760,333,400,564,300,300,333,500,453,250,333,300,310,500,750,750,750,444,722,722,722,722,722,722,889,667,611,611,611,611,333,333,333,333,722,722,722,722,722,722,722,564,722,722,722,722,722,722,556,500,444,444,444,444,444,444,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,564,500,500,500,500,500,500,500,500],"Times-Italic":[250,333,420,500,500,833,778,214,333,333,500,675,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,675,675,675,500,920,611,611,667,722,611,611,722,722,333,444,667,556,833,667,722,611,722,611,500,556,722,611,833,611,556,556,389,278,389,422,500,333,500,500,444,500,444,278,500,500,278,278,444,278,722,500,500,500,500,389,389,278,500,444,667,444,444,389,400,275,400,541,761,500,761,333,500,556,889,500,500,333,1000,500,333,944,761,556,761,761,333,333,556,556,350,500,889,333,980,389,333,667,761,389,556,250,389,500,500,500,500,275,500,333,760,276,500,675,333,760,333,400,675,300,300,333,500,523,250,333,300,310,500,750,750,750,500,611,611,611,611,611,611,889,667,611,611,611,611,333,333,333,333,722,667,722,722,722,722,722,675,722,722,722,722,722,556,611,500,500,500,500,500,500,500,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,675,500,500,500,500,500,444,500,444]};
  const tipos=Object.keys(larguras);
  const win='€�‚ƒ„…†‡ˆ‰Š‹Œ�Ž��‘’“”•–—˜™š›œ�žŸ';
  function codigo(c){
    const v=c.codePointAt(0);
    if ((v>=32&&v<=126)||(v>=160&&v<=255)) return v;
    const k=win.indexOf(c);
    if (k>=0 && c!=='�') return 128+k;
    throw new Error('Para gerar o PDF, substitua o caractere “'+c+'”. O texto para WhatsApp aceita emojis.');
  }
  function largura(s,t,n,esp=0) {
    return Array.from(s).reduce((w,c)=>w+larguras[tipos[t]][codigo(c)-32]*n/1000+esp,0);
  }
  function linhas(s,t,n,w,esp=0) {
    const out=[];
    let atual='';
    for(const palavra of s.split(' ')) {
      const unida=atual?atual+' '+palavra:palavra;
      if(largura(unida,t,n,esp)<=w){ atual=unida;continue; }
      if(atual)out.push(atual);
      atual='';
      for(const c of palavra){
        if(largura(atual+c,t,n,esp)>w){out.push(atual);atual='';}
        atual+=c;
      }
    }
    if(atual)out.push(atual);
    return out;
  }

  // Uma só composição para a prévia e o arquivo. Coordenadas em pontos A4.
  function pagina(m) {
    const tinta='#142d36', ouro='#c99658', papel='#fdfbf7', azul='#485c64', creme='#f0ece3', regra='#d8d8cc';
    for(const escala of [1,0.96,0.9,0.84,0.79,0.74,0.69,0.64,0.59]) {
      const itens=[];
      const caixa=(x,y,w,h,cor)=>itens.push({tipo:'rect',x,y,w,h,cor});
      const risco=(y,cor=regra)=>caixa(43,y,509,0.8,cor);
      function texto(x,y,s,t,n,cor=tinta,esp=0,direita=false) {
        if(!s)return;
        const w=largura(s,t,n,esp);
        itens.push({tipo:'text',s,t,n,x:direita?x-w:x,y,cor,esp});
      }
      function paragrafo(x,y,s,t,n,cor,w,entrelinha) {
        for (const l of linhas(s,t,n,w)) {texto(x,y,l,t,n,cor);y+=entrelinha;}
        return y;
      }
      function ajustado(x,y,s,t,max,cor,w,esp=0,dir=false) {
        const n=Math.min(max,(w-esp*s.length)/Math.max(1,largura(s,t,1)));
        texto(x,y,s,t,n,cor,esp,dir);
      }
      caixa(0,0,595,842,papel);
      caixa(0,0,595,204,tinta);
      // Linhas ópticas em torno de uma abertura, recortadas pelo cabeçalho.
      for(let i=0;i<21;i++){
        const pontos=[];
        for(let j=0;j<=96;j++){
          const a=Math.PI*j/48, ang=i*0.045-0.65;
          const xx=(91+i*2.3)*Math.cos(a), yy=(49+i*1.7)*Math.sin(a);
          pontos.push([556+xx*Math.cos(ang)-yy*Math.sin(ang),130+xx*Math.sin(ang)+yy*Math.cos(ang)]);
        }
        itens.push({tipo:'curva',pontos,cor:i%4===0?'#648184':'#416069'});
      }
      caixa(0,204,595,638,papel);
      ajustado(43,42,(m.marca||'Proposta de serviço').toLocaleUpperCase('pt-BR'),1,11.2,'#fffdf8',347,1.6);
      texto(552,42,m.data,0,10.5,'#f2e6d1',0.65,true);
      risco(60,'#587078');
      texto(43,88,m.marca?'PROPOSTA COMERCIAL':'ORÇAMENTO',1,9.3,'#f3c891',1.8);
      let tam=40;
      while(tam>18 && linhas(m.nome,2,tam,394).length>2)tam--;
      const titulo=linhas(m.nome,2,tam,394);
      if(titulo.length>2)throw new Error('Abrevie o nome do serviço para caber no PDF.');
      const ty=titulo.length===1?140:121;
      titulo.forEach((s,i)=>texto(42,ty+i*(tam+1),s,2,tam,'#fffdf8'));
      if(m.cliente)ajustado(43,183,'Para '+m.cliente,3,16,'#f3dfba',400);
      let y=204;
      const gap=n=>n*escala;
      const desc=[m.descricao,m.album?nomeAlbum(m)+' · '+m.album:''].filter(Boolean);
      if(desc.length) {
        y+=gap(40);
        texto(43,y,m.precos.length>1?'Serviço e opção de álbum':'O que está incluído',2,gap(23));
        y+=gap(25);
        for(const d of desc)y=paragrafo(43,y,d,0,gap(12.7),azul,501,gap(17.5));
        y+=gap(5);
      }else y+=gap(23);
      const infos=[['Tempo de cobertura',m.cobertura],['Prazo de entrega do material',m.prazo],['Forma de entrega',m.entrega]];
      const detalhe=(k,v,mais='')=>{
        if(!v && !mais)return;
        risco(y);
        y+=gap(23);
        texto(43,y,k,1,gap(11.4));
        y=paragrafo(224,y,v||mais,0,gap(12.2),tinta,327,gap(15.8));
        if(v && mais)y=paragrafo(224,y+gap(2),mais,0,gap(11.7),azul,327,gap(15.1));
        y+=gap(7);
      };
      for(const [k,v] of infos)detalhe(k,v);
      y+=gap(12);
      const outras=m.precos.slice(0,-1);
      const [rotulo,preco]=m.precos[m.precos.length-1];
      const altura=gap(78+outras.length*26);
      caixa(43,y,509,altura,creme);
      caixa(43,y,3,altura,ouro);
      let base=y+gap(26);
      for(const [k,v] of outras){
        texto(62,base,k,0,gap(12.5),azul);
        texto(534,base,v,0,gap(12.5),tinta,0,true);
        base+=gap(24);
      }
      if(outras.length)caixa(62,base-gap(9),472,0.75,regra);
      texto(62,y+altura-gap(30),rotulo==='Valor total'?'Investimento':rotulo,2,gap(21.5));
      ajustado(534,y+altura-gap(29),preco,2,gap(29),tinta,270,0,true);
      y+=altura+gap(23);
      detalhe('Forma de pagamento',m.pagamento,m.condicoes);
      detalhe('Validade da proposta',m.validade);
      if(m.pagamento||m.condicoes||m.validade)risco(y);
      if(y>742)continue;
      risco(758,ouro);
      texto(43,788,'Vamos combinar os detalhes?',3,18.8);
      if(m.contato)ajustado(43,812,m.contato,0,11.5,azul,500);
      else texto(43,811,'Responda a esta proposta para consultar a disponibilidade da data.',0,11.3,azul);
      return itens;
    }
    throw new Error('Resuma a descrição ou as condições para caber em uma página.');
  }

  const n=x=>Number(x.toFixed(3));
  function cor(c) {return [1,3,5].map(i=>n(parseInt(c.slice(i,i+2),16)/255)).join(' ');}
  const hex=s=>Array.from(s,c=>codigo(c).toString(16).padStart(2,'0')).join('');
  function pdf(m) {
    const stream=pagina(m).map(a=>{
      if(a.tipo==='rect')return cor(a.cor)+' rg '+[a.x,842-a.y-a.h,a.w,a.h].map(n).join(' ')+' re f';
      if(a.tipo==='curva')return cor(a.cor)+' RG 0.52 w '+a.pontos.map(([x,y],i)=>n(x)+' '+n(842-y)+(i?' l':' m')).join(' ')+' S';
      return 'BT /F'+a.t+' '+n(a.n)+' Tf '+cor(a.cor)+' rg '+n(a.esp)+' Tc '+n(a.x)+' '+n(842-a.y)+' Td <'+hex(a.s)+'> Tj ET';
    }).join('\n')+'\n';
    const objs=[
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F0 5 0 R /F1 6 0 R /F2 7 0 R /F3 8 0 R >> >> /Contents 4 0 R >>',
      '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream',
      ...tipos.map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' /Encoding /WinAnsiEncoding >>')
    ];
    let out='%PDF-1.4\n',xref='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n';
    objs.forEach((o,i)=>{
      xref+=String(out.length).padStart(10,'0')+' 00000 n \n';
      out+=(i+1)+' 0 obj\n'+o+'\nendobj\n';
    });
    const pos=out.length;
    return new TextEncoder().encode(out+xref+'trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF\n');
  }
  function desenhar(el,m) {
    const montar=(tag,attrs)=>{
      const item=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v);
      el.append(item);
      return item;
    };
    el.replaceChildren();
    for (const a of pagina(m)){
      if(a.tipo==='rect') montar('rect',{x:a.x,y:a.y,width:a.w,height:a.h,fill:a.cor});
      else if(a.tipo==='curva') montar('polyline',{points:a.pontos.map(p=>p.map(n).join(',')).join(' '),stroke:a.cor,'stroke-width':0.52,fill:'none'});
      else montar('text',{x:a.x,y:a.y,fill:a.cor,'font-family':a.t<2?'Arial,sans-serif':'Georgia,serif',
        'font-style':a.t===3?'italic':'normal','font-weight':a.t===1?'bold':'normal','font-size':a.n,
        'letter-spacing':a.esp,textLength:largura(a.s,a.t,a.n,a.esp),lengthAdjust:'spacingAndGlyphs'}).textContent=a.s;
    }
  }
  const api=Object.freeze({criar,mensagem,duracao,pagina,pdf,desenhar});
  if(node) module.exports=api; else root.PropostaFM=api;
}(typeof globalThis==='object'?globalThis:this));
