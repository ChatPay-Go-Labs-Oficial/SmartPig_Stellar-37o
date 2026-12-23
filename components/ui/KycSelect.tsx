import { useState } from 'react';
import { Modal, View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';
import { Colors, Accent, Font, FontSize, Radius, Spacing } from '@/constants/theme';

export function KycSelect<T extends string>({label,value,options,onChange,searchable=false}:{
  label:string; value:T|undefined; options: readonly (readonly [T,string])[]; onChange:(value:T)=>void; searchable?:boolean;
}) {
  const [open,setOpen]=useState(false);
  const [search,setSearch]=useState('');
  const selected=options.find(([id])=>id===value);
  return <View style={s.field}>
    <Text style={s.label}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={label} style={s.control} onPress={()=>{setSearch('');setOpen(true);}}>
      <Text style={s.value}>{selected?.[1] ?? 'Selecionar'}</Text>
    </Pressable>
    <Modal visible={open} animationType="slide" onRequestClose={()=>setOpen(false)}>
      <View style={s.modal}>
        <Text style={s.title}>{label}</Text>
        {searchable && <TextInput autoCapitalize="none" style={s.control} value={search} onChangeText={setSearch} placeholder="Buscar" placeholderTextColor={Colors.mutedForeground}/>}
        <FlatList keyboardShouldPersistTaps="handled" data={options.filter(([id,name])=>(name+' '+id).toLocaleLowerCase().includes(search.toLocaleLowerCase()))} keyExtractor={item=>item[0]} renderItem={({item})=><Pressable accessibilityRole="button" style={s.option} onPress={()=>{onChange(item[0]);setOpen(false);}}><Text style={s.value}>{item[1]}{item[0]===value?' ✓':''}</Text></Pressable>}/>
        <Pressable style={s.option} onPress={()=>setOpen(false)}><Text style={s.value}>Cancelar</Text></Pressable>
      </View>
    </Modal>
  </View>;
}
const s=StyleSheet.create({
  field:{gap:Spacing[2]}, label:{fontSize:FontSize.bodySmall,fontFamily:Font.bold,color:Colors.mutedForeground},
  control:{backgroundColor:Colors.surface,borderWidth:1,borderColor:Colors.border,borderRadius:Radius.sm,padding:14,color:Colors.foreground},
  value:{color:Colors.foreground,fontSize:FontSize.body,fontFamily:Font.regular},
  title:{fontSize:FontSize.heading,color:Colors.foreground,fontFamily:Font.bold,marginBottom:Spacing[3]},
  modal:{flex:1,backgroundColor:Colors.background,padding:Spacing[6],paddingTop:60},
  option:{paddingVertical:18,borderBottomWidth:1,borderBottomColor:Colors.border},
});
