import React from 'react';
import Modal from 'react-native-modal';
import { View, Text, StyleSheet } from 'react-native';

interface AppModalProps {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const AppModal: React.FC<AppModalProps> = ({ isVisible, onClose, title, children }) => {
  return (
    <Modal isVisible={isVisible} onBackdropPress={onClose}>
      <View style={styles.container}>
        <Text style={styles.title}>{title}</Text>
        {children}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: 'white', padding: 20, borderRadius: 10 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
});

export default AppModal;