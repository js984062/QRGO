import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

interface ModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ModalFloating({ visible, onClose }: ModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Área de contenido / Diseño personalizado */}
          <View style={styles.content}>
            <Text style={styles.title}>Titulo</Text>
            <Text style={styles.description}>
              Selecione la ubicacion del inventario
            </Text>
          </View>

          {/* Botón en la parte inferior */}
          <Pressable style={styles.bottomButton} onPress={onClose}>
            <Text style={styles.buttonText}>Guardar Datos</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Fondo oscuro semitransparente
    justifyContent: 'center',
    alignItems: 'center',
  },
modalCard: {
  width: '85%',
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  padding: 24,
  // Para Android:
  elevation: 5,
},
  content: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
  },
  bottomButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  
});