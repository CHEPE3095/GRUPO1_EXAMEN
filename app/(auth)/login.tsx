import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, KeyboardAvoidingView,
  Platform, Alert
} from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [modo, setModo] = useState<'login' | 'registro'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validar = () => {
    if (!email.trim()) return 'El email es requerido';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Email inválido';
    if (!password) return 'La contraseña es requerida';
    if (password.length < 6) return 'Mínimo 6 caracteres';
    if (modo === 'registro' && password !== confirm) return 'Las contraseñas no coinciden';
    return null;
  };

  const handleSubmit = async () => {
    const err = validar();
    if (err) { setError(err); return; }
    setLoading(true);
    setError(null);
    const { error } = modo === 'login'
      ? await signIn(email, password)
      : await signUp(email, password);
    if (error) setError(error);
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>📦 STOCKPRO</Text>
        <Text style={styles.subtitulo}>Control de inventario personal</Text>

        {error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput style={styles.input} placeholder="tu@email.com" value={email}
          onChangeText={t => { setEmail(t); setError(null); }}
          keyboardType="email-address" autoCapitalize="none" />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput style={styles.input} placeholder="Mínimo 6 caracteres" value={password}
          onChangeText={t => { setPassword(t); setError(null); }}
          secureTextEntry />

        {modo === 'registro' && <>
          <Text style={styles.label}>Confirmar contraseña</Text>
          <TextInput style={styles.input} placeholder="Repite tu contraseña" value={confirm}
            onChangeText={t => { setConfirm(t); setError(null); }}
            secureTextEntry />
        </>}

        <TouchableOpacity style={styles.boton} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.botonText}>{loading ? 'Cargando...' : modo === 'login' ? 'Entrar' : 'Registrarme'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => { setModo(m => m === 'login' ? 'registro' : 'login'); setError(null); }}>
          <Text style={styles.toggleText}>
            {modo === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F0F' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  titulo: { color: '#F5F5F5', fontSize: 32, fontWeight: '900', textAlign: 'center', marginBottom: 8 },
  subtitulo: { color: '#9CA3AF', fontSize: 14, textAlign: 'center', marginBottom: 32 },
  errorBox: { backgroundColor: '#3B0000', borderRadius: 8, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 13 },
  label: { color: '#9CA3AF', fontSize: 12, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  input: { backgroundColor: '#222', borderRadius: 10, borderWidth: 1, borderColor: '#2E2E2E', color: '#F5F5F5', padding: 14, marginBottom: 16, fontSize: 15 },
  boton: { backgroundColor: '#F59E0B', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 8, marginBottom: 16 },
  botonText: { color: '#0F0F0F', fontWeight: '700', fontSize: 15 },
  toggleText: { color: '#F59E0B', textAlign: 'center', fontSize: 14 },
});