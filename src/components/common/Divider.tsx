import React from 'react';
import { View, StyleSheet } from 'react-native';

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  divider: { height: 1, backgroundColor: 'grey', marginVertical: 10 },
});

export default Divider;