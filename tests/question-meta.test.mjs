import {test} from 'node:test'
import assert from 'node:assert/strict'
import {metadata} from '../build/lib/question-meta.mjs'
const record={exam:'CTAI',id:'SYN-CTAI-00001',snapshot:{statement:'Qual   é a pergunta?',answer:'SEGREDO'}}
test('metas usam prova, enunciado e ID sem gabarito',()=>{
 const {title,description}=metadata(record,'pt')
 assert.match(title,/CT-AI.*Qual é a pergunta.*00001/)
 assert.match(description,/SYN-CTAI-00001/)
 assert(!description.includes('SEGREDO'))
 assert.match(metadata({...record,retired:true},'en').title,/Retired question/)
})
test('resumo limitado por palavra',()=>{
 const value=metadata({...record,snapshot:{statement:'pergunta '.repeat(90)}},'pt')
 assert(value.description.length<=165)
 assert(value.description.endsWith('pergunta…'))
})
