import React from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import Button from '../common/Button';

interface CalculateButtonProps {
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}

const CalculateButton: React.FC<CalculateButtonProps> = ({ onPress, disabled, loading }) => {
  return (
    <Button
      title={loading ? 'Calculating...' : 'Calculate Nutrition'}
      onPress={onPress}
      disabled={disabled || loading}
    />
  );
};

export default CalculateButton;