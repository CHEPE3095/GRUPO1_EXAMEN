import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, KeyboardAvoidingView,
  Platform, SafeAreaView
} from 'react-native';
import { useProductos } from '../../hooks/useProductos';
import { useLocalSearchParams, useRouter } from 'expo-router';

const CATEGORIAS = ['Electrónica', 'Alimentos', 'Ropa', 'Herramientas', 'Limpieza', 'Muebles', 'Otros'];

export default function AgregarScreen() {
  const { crearProducto, actualizarProducto } = useProductos();
  const router = useRouter();
  const params = useLocalSearchParams();

  const esEdicion = !!params.id;
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [categoria, setCategoria] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errores, setErrores] = useState<Record<string, string>>({});

  useEffect(() => {
    if (esEdicion) {
      setNombre(String(params.nombre ?? ''));
      setPrecio(String(params.precio ?? ''));
      setCantidad(String(params.cantidad ?? ''));
      setCategoria(String(params.categoria ?? ''));
    }
  }, [params.id]);

  const validar = () => {
    const e: Record<string, string> = {};
    if (!nombre.trim()) e.nombre = 'El nombre es requerido';
    if (!precio.trim()) e.precio = 'El precio es requerido';
    else if (isNaN(parseFloat(precio)) || parseFloat(precio) < 0) e.precio = 'Precio inválido';
    if (!cantidad.trim()) e.cantidad = 'La cantidad es requerida';
    else if (isNaN(parseInt(cantidad)) || parseInt(cantidad) < 0) e.cantidad = 'Cantidad inválida';
    if (!categoria) e.categoria = 'Selecciona una categoría';
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleGuardar = async () => {
    if (!validar()) return;
    setLoading(true);
    setError(null);
    const input = { nombre: nombre.trim(), precio: parseFloat(precio), cantidad: parseInt(cantidad), categoria };
    const { error } = esEdicion
      ? await actualizarProducto(String(params.id), input)
      : await crearProducto(input);
    if (error) setError(error);
    else {
      setNombre(''); setPrecio(''); setCantidad(''); setCategoria('');
      router.replace('/(tabs)');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.titulo}>{esEdicion ? '✏️ Editar producto' : '➕ Nuevo producto'}</Text>

          {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

          <Text style={styles.label}>Nombre</Text>
          <TextInput style={[styles.input, errores.nombre && styles.inputError]}
            placeholder="Ej. Laptop Dell" placeholderTextColor="#6B7280"
            value={nombre} onChangeText={t => { setNombre(t); setErrores(e => ({ ...e, nombre: '' })); }} />
          {errores.nombre && <Text style={styles.fieldError}>{errores.nombre}</Text>}

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Precio (₡)</Text>
              <TextInput style={[styles.input, errores.precio && styles.inputError]}
                placeholder="0.00" placeholderTextColor="#6B7280"
                value={precio} onChangeText={t => { setPrecio(t); setErrores(e => ({ ...e, precio: '' })); }}
                keyboardType="decimal-pad" />
              {errores.precio && <Text style={styles.fieldError}>{errores.precio}</Text>}
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Cantidad</Text>
              <TextInput style={[styles.input, errores.cantidad && styles.inputError]}
                placeholder="0" placeholderTextColor="#6B7280"
                value={cantidad} onChangeText={t => { setCantidad(t); setErrores(e => ({ ...e, cantidad: '' })); }}
                keyboardType="number-pad" />
              {errores.cantidad && <Text style={styles.fieldError}>{errores.cantidad}</Text>}
            </View>
          </View>

          <Text style={styles.label}>Categoría</Text>
          {errores.categoria && <Text style={styles.fieldError}>{errores.categoria}</Text>}
          <View style={styles.catGrid}>
            {CATEGORIAS.map(cat => (
              <TouchableOpacity key={cat}
                style={[styles.catChip, categoria === cat && styles.catChipActivo]}
                onPress={() => { setCategoria(cat); setErrores(e => ({ ...e, categoria: '' })); }}>
                <Text style={[styles.catText, categoria === cat && styles.catTextActivo]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.boton} onPress={handleGuardar} disabled={loading}>
            <Text style={styles.botonText}>{loading ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Agregar producto'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.botonCancelar} onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.botonCancelarText}>Cancelar</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },
  scroll: { padding: 24, paddingBottom: 48 },
  titulo: { color: '#F5F5F5', fontSize: 22, fontWeight: '900', marginBottom: 24 },
  errorBox: { backgroundColor: '#3B0000', borderRadius: 8, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 13 },
  label: { color: '#9CA3AF', fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  input: { backgroundColor: '#222', borderRadius: 10, borderWidth: 1, borderColor: '#2E2E2E', color: '#F5F5F5', padding: 14, marginBottom: 4, fontSize: 15 },
  inputError: { borderColor: '#EF4444' },
  fieldError: { color: '#EF4444', fontSize: 12, marginBottom: 8 },
  row: { flexDirection: 'row', marginBottom: 4 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  catChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2E2E2E' },
  catChipActivo: { backgroundColor: '#F59E0B', borderColor: '#F59E0B' },
  catText: { color: '#9CA3AF', fontSize: 13, fontWeight: '600' },
  catTextActivo: { color: '#0F0F0F' },
  boton: { backgroundColor: '#F59E0B', borderRadius: 10, padding: 16, alignItems: 'center', marginBottom: 12 },
  botonText: { color: '#0F0F0F', fontWeight: '700', fontSize: 15 },
  botonCancelar: { borderRadius: 10, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#F59E0B' },
  botonCancelarText: { color: '#F59E0B', fontWeight: '700', fontSize: 15 },
});