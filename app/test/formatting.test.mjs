import test from 'node:test';import assert from 'node:assert/strict';
import {readingText,setLanguage,getLanguage} from '../public/i18n.js';
test('measurement precision stays visible, percentages keep one decimal and counts stay integral',()=>{
 const original=getLanguage();
 try{for(const [language,decimal]of [['de',','],['en','.'],['fr',',']]){
  setLanguage(language);assert.equal(readingText({id:'percent',kind:'float',ratio:true,precision:0},{number:.1}),'10'+decimal+'0');
  assert.equal(readingText({id:'number',kind:'float',precision:2},{number:10}),'10'+decimal+'00');
  assert.equal(readingText({id:'count',kind:'uint32',precision:0},{number:10}),'10');
  assert.equal(readingText({id:'list',kind:'float',repeated:true,precision:1},{text:'1: 10 · 2: 12,5'}),'1: 10'+decimal+'0 · 2: 12'+decimal+'5');
 }}finally{setLanguage(original);}
});
