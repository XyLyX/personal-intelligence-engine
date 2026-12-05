import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {loadDictionary,parseDictionaryStream} from "../../vectors/adapters/dictionaryLoader.ts";

test("dictionary review candidate validates privately and fails closed for production",()=>{
 const path=new URL("../interpretations/production-dictionary-v0.1.0-candidate.yaml",import.meta.url);
 const docs=parseDictionaryStream(readFileSync(path,"utf8"));
 const options={expectedVersion:"loshutalk-dictionary-v0.1.0-candidate",engineVersion:"loshu-v1"};
 const privateResult=loadDictionary(...docs,{...options,allowTestOnly:true});
 assert.equal(privateResult.ok,true,JSON.stringify(privateResult));
 assert.equal(privateResult.dictionary.interpretations.numbers.length,9);
 assert.deepEqual(privateResult.dictionary.interpretations.numbers[5].themes,["RESPONSIBILITY","RELATIONSHIP","HARMONY"]);
 assert.deepEqual(privateResult.dictionary.interpretations.numbers[7].themes,["RESOURCE","STRUCTURE"]);
 assert.equal(loadDictionary(...docs,options).ok,false);
});
