import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, SafeAreaView, RefreshControl, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProductos, Producto } from '../../hooks/useProductos';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'expo-router';

export default function InventarioScreen() {
  const { user, signOut } = useAuth();
  const { productos, productosBajoStock, loading, error, eliminarProducto, refrescar } = useProductos();
  const router = useRouter();
  const [busqueda, setBusqueda] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refrescar();
    setRefreshing(false);
  };

  const productosFiltrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const handleEliminar = (id: string, nombre: string) => {
    Alert.alert('Eliminar', `¿Eliminar "${nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => eliminarProducto(id) },
    ]);
  };

  const valorTotal = productos.reduce((acc, p) => acc + p.precio * p.cantidad, 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.titulo}>📦 STOCKPRO</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
        <TouchableOpacity onPress={signOut}>
          <Ionicons name="log-out-outline" size={24} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{productos.length}</Text>
          <Text style={styles.statLbl}>Productos</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statVal, { color: '#22C55E' }]}>
            ₡{(valorTotal / 1000).toFixed(1)}K
          </Text>
          <Text style={styles.statLbl}>Valor total</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statVal, productosBajoStock.length > 0 && { color: '#F97316' }]}>
            {productosBajoStock.length}
          </Text>
          <Text style={styles.statLbl}>Stock bajo</Text>
        </View>
      </View>

      {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color="#6B7280" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar producto..."
          placeholderTextColor="#6B7280"
          value={busqueda}
          onChangeText={setBusqueda}
        />
      </View>

      <FlatList
        data={productosFiltrados}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F59E0B" />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Sin productos. ¡Agrega uno!</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, item.cantidad <= 5 && styles.cardWarning]}>
            {item.cantidad <= 5 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>⚠️ STOCK BAJO</Text>
              </View>
            )}
            <View style={styles.cardHeader}>
              <Text style={styles.cardCategoria}>{item.categoria}</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/agregar', params: { id: item.id, nombre: item.nombre, precio: String(item.precio), cantidad: String(item.cantidad), categoria: item.categoria } })}>
                  <Ionicons name="pencil" size={18} color="#F59E0B" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleEliminar(item.id, item.nombre)} style={{ marginLeft: 16 }}>
                  <Ionicons name="trash" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.cardNombre}>{item.nombre}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.cardMeta}>₡{item.precio.toLocaleString('es-CR')}</Text>
              <Text style={styles.cardMeta}>{item.cantidad} uds</Text>
              <Text style={styles.cardMeta}>Total: ₡{(item.precio * item.cantidad).toLocaleString('es-CR')}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#2E2E2E' },
  titulo: { color: '#F5F5F5', fontSize: 20, fontWeight: '900' },
  email: { color: '#6B7280', fontSize: 11 },
  statsRow: { flexDirection: 'row', padding: 16, gap: 8 },
  stat: { flex: 1, backgroundColor: '#1A1A1A', borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#2E2E2E' },
  statVal: { color: '#F59E0B', fontSize: 18, fontWeight: '800' },
  statLbl: { color: '#6B7280', fontSize: 10, marginTop: 2 },
  errorBox: { margin: 16, backgroundColor: '#3B0000', borderRadius: 8, padding: 12, borderWidth: 1, borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 13 },
  searchRow: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: '#222', borderRadius: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: '#2E2E2E' },
  searchInput: { flex: 1, color: '#F5F5F5', padding: 12, fontSize: 15 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#6B7280', fontSize: 16 },
  card: { backgroundColor: '#1A1A1A', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#2E2E2E' },
  cardWarning: { borderColor: '#F97316' },
  badge: { marginBottom: 8 },
  badgeText: { color: '#F97316', fontSize: 11, fontWeight: '700' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardCategoria: { color: '#6B7280', fontSize: 12, backgroundColor: '#222', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  cardActions: { flexDirection: 'row' },
  cardNombre: { color: '#F5F5F5', fontSize: 17, fontWeight: '700', marginBottom: 10 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#2E2E2E', paddingTop: 8 },
  cardMeta: { color: '#F59E0B', fontSize: 12, fontWeight: '600' },
});
