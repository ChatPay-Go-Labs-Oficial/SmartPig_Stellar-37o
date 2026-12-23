import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { Text, View, Pressable, StyleSheet, TextInput } from 'react-native';
import { V2Colors, V2Font } from '@/constants/theme-v2';
import { KycRadioList } from './KycRadioList';
export function ComplianceChoice({label,options,value,onChange,searchable=false}:{
 label:string;options:readonly (readonly [string,string])[];value:string;onChange:(key:string)=>void;searchable?:boolean;
}) {
 const {i18n}=useTranslation();
 const es=i18n.language.startsWith('es');
 const [open,setOpen]=useState(false);
 const [filter,setFilter]=useState('');
 const labelOf=options.find(([key])=>key===value)?.[1];
 return <View style={s.wrap}>
  <Text style={s.title}>{label}</Text>
  <Pressable style={s.box} onPress={()=>{setFilter('');setOpen(!open);}} accessibilityRole="button" accessibilityState={{expanded:open}}>
    <Text style={s.text}>{labelOf??(es?'Seleccionar':'Selecionar')}</Text>
  </Pressable>
  {open&&<>
    {searchable&&<TextInput style={[s.box,s.text]} value={filter} onChangeText={setFilter} placeholder="Buscar" placeholderTextColor={V2Colors.textSecondary}/>}
    <KycRadioList options={options.filter(([k,v])=>(k+' '+v).toLowerCase().includes(filter.toLowerCase())).map(([key,label])=>({key,label}))} selected={value} onSelect={key=>{onChange(key);setOpen(false);}}/>
  </>}
 </View>;
}
const s=StyleSheet.create({wrap:{gap:8},title:{fontFamily:V2Font.bold,color:V2Colors.textSecondary,fontSize:13},box:{padding:14,borderRadius:14,borderWidth:1,borderColor:V2Colors.surfaceBorderStrong,backgroundColor:V2Colors.surface},text:{fontFamily:V2Font.medium,color:V2Colors.text,fontSize:14}});
