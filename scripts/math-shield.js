'use strict';

const STORE_KEY = Symbol('mathShieldStore');
const TOKEN_RE = /MATHSHIELDTOKEN(\d+)ENDTOKEN/g;

hexo.extend.filter.register('before_post_render', data => {
  if (!data.mathjax || !data.content) return data;

  const store = [];
  data.content = data.content.replace(/\$\$([\s\S]+?)\$\$|\$([^\$\n]+?)\$/g, (match, block, inline) => {
    const id = store.length;
    const isBlock = block !== undefined;
    store.push({
      tex: (isBlock ? block : inline).trim(),
      display: isBlock
    });
    return isBlock ? `\n\nMATHSHIELDTOKEN${id}ENDTOKEN\n\n` : `MATHSHIELDTOKEN${id}ENDTOKEN`;
  });
  data[STORE_KEY] = store;
  return data;
}, 1);

hexo.extend.filter.register('after_post_render', data => {
  if (!data.mathjax || !data[STORE_KEY]) return data;
  const store = data[STORE_KEY];

  data.content = data.content
    .replace(/<p>\s*MATHSHIELDTOKEN(\d+)ENDTOKEN\s*<\/p>/g, (match, id) => {
      const item = store[Number(id)];
      return item.display ? `$$${item.tex}$$` : `$${item.tex}$`;
    })
    .replace(TOKEN_RE, (match, id) => {
      const item = store[Number(id)];
      return item.display ? `$$${item.tex}$$` : `$${item.tex}$`;
    });

  return data;
}, 1);
