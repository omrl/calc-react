import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import {
  Appbar,
  Badge,
  Button,
  Divider,
  MD3DarkTheme,
  PaperProvider,
  Portal,
  Snackbar,
  Surface,
  Text,
} from 'react-native-paper';

const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#8ab4f8',
    secondary: '#81c995',
    surface: '#111318',
    surfaceVariant: '#2f333d',
    background: '#0b0d10',
    error: '#fb7185',
    onPrimary: '#0b0d10',
    onSurface: '#f8fafc',
  },
};

const buttons = [
  [
    { value: 'C', type: 'action', icon: 'refresh' },
    { value: 'DEL', type: 'action', icon: 'backspace-outline' },
    { value: '/', type: 'operator' },
    { value: 'x', type: 'operator' },
  ],
  [
    { value: '7', type: 'number' },
    { value: '8', type: 'number' },
    { value: '9', type: 'number' },
    { value: '-', type: 'operator' },
  ],
  [
    { value: '4', type: 'number' },
    { value: '5', type: 'number' },
    { value: '6', type: 'number' },
    { value: '+', type: 'operator' },
  ],
  [
    { value: '1', type: 'number' },
    { value: '2', type: 'number' },
    { value: '3', type: 'number' },
    { value: '=', type: 'equals' },
  ],
  [
    { value: '0', type: 'number', wide: true },
    { value: '.', type: 'number' },
    { value: '00', type: 'number' },
  ],
];

export default function App() {
  const [display, setDisplay] = useState('0');
  const [firstValue, setFirstValue] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForSecondValue, setWaitingForSecondValue] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  function resetCalculator() {
    setDisplay('0');
    setFirstValue(null);
    setOperator(null);
    setWaitingForSecondValue(false);
  }

  function removeLastDigit() {
    if (waitingForSecondValue) {
      return;
    }

    setDisplay((currentDisplay) => {
      if (currentDisplay.length <= 1) {
        return '0';
      }

      return currentDisplay.slice(0, -1);
    });
  }

  function insertNumber(value) {
    if (display === 'Erro') {
      resetCalculator();
      setDisplay(value === '.' ? '0.' : value);
      return;
    }

    if (waitingForSecondValue) {
      setDisplay(value === '.' ? '0.' : value);
      setWaitingForSecondValue(false);
      return;
    }

    if (value === '.' && display.includes('.')) {
      return;
    }

    if (display === '0' && value === '00') {
      return;
    }

    if (display === '0' && value !== '.') {
      setDisplay(value);
      return;
    }

    setDisplay(`${display}${value}`);
  }

  function calculate(firstNumber, secondNumber, selectedOperator) {
    switch (selectedOperator) {
      case '+':
        return firstNumber + secondNumber;
      case '-':
        return firstNumber - secondNumber;
      case 'x':
        return firstNumber * secondNumber;
      case '/':
        return secondNumber === 0 ? null : firstNumber / secondNumber;
      default:
        return secondNumber;
    }
  }

  function formatResult(value) {
    if (value === null) {
      setSnackbarVisible(true);
      return 'Erro';
    }

    return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(8)));
  }

  function chooseOperator(selectedOperator) {
    if (display === 'Erro') {
      resetCalculator();
      return;
    }

    const inputValue = Number(display);

    if (firstValue === null) {
      setFirstValue(inputValue);
    } else if (operator) {
      const result = calculate(firstValue, inputValue, operator);
      const formattedResult = formatResult(result);

      setDisplay(formattedResult);
      setFirstValue(result);

      if (result === null) {
        setOperator(null);
        setWaitingForSecondValue(true);
        return;
      }
    }

    setOperator(selectedOperator);
    setWaitingForSecondValue(true);
  }

  function resolveOperation() {
    if (!operator || firstValue === null || waitingForSecondValue) {
      return;
    }

    const result = calculate(firstValue, Number(display), operator);

    setDisplay(formatResult(result));
    setFirstValue(null);
    setOperator(null);
    setWaitingForSecondValue(true);
  }

  function handleButtonPress(value) {
    if (!Number.isNaN(Number(value)) || value === '.') {
      insertNumber(value);
      return;
    }

    if (value === 'C') {
      resetCalculator();
      return;
    }

    if (value === 'DEL') {
      removeLastDigit();
      return;
    }

    if (value === '=') {
      resolveOperation();
      return;
    }

    chooseOperator(value);
  }

  function getButtonColors(type) {
    if (type === 'operator' || type === 'equals') {
      return {
        buttonColor: theme.colors.primary,
        textColor: theme.colors.onPrimary,
      };
    }

    if (type === 'action') {
      return {
        buttonColor: theme.colors.surfaceVariant,
        textColor: theme.colors.onSurface,
      };
    }

    return {
      buttonColor: '#20232a',
      textColor: theme.colors.onSurface,
    };
  }

  return (
    <PaperProvider theme={theme}>
      <SafeAreaView style={styles.safeArea}>
        <Appbar.Header mode="center-aligned" style={styles.appbar}>
          <Appbar.Content title="Calculadora" titleStyle={styles.appbarTitle} />
          <Appbar.Action icon="refresh" onPress={resetCalculator} />
        </Appbar.Header>

        <View style={styles.container}>
          <Surface elevation={0} mode="flat" style={styles.calculator}>
            <Surface elevation={0} mode="flat" style={styles.display}>
              <View style={styles.displayHeader}>
                {operator && firstValue !== null ? (
                  <Badge size={34} style={styles.operatorBadge}>
                    {operator}
                  </Badge>
                ) : (
                  <View style={styles.badgePlaceholder} />
                )}

                <Text variant="titleMedium" style={styles.expression}>
                  {operator && firstValue !== null ? firstValue : ' '}
                </Text>
              </View>

              <Text variant="displayLarge" style={styles.displayText} numberOfLines={1}>
                {display}
              </Text>
            </Surface>

            <Divider bold style={styles.divider} />

            <View style={styles.keyboard}>
              {buttons.map((row) => (
                <View key={row.map((button) => button.value).join('-')} style={styles.row}>
                  {row.map((button) => (
                    button.icon ? (
                      <Button
                        key={button.value}
                        mode="contained-tonal"
                        icon={button.icon}
                        compact
                        style={styles.button}
                        labelStyle={styles.actionButtonLabel}
                        onPress={() => handleButtonPress(button.value)}
                        buttonColor={theme.colors.surfaceVariant}
                        textColor={theme.colors.onSurface}
                      >
                        {button.value === 'DEL' ? '' : button.value}
                      </Button>
                    ) : (
                      <Button
                        key={button.value}
                        mode={button.type === 'number' ? 'contained-tonal' : 'contained'}
                        compact
                        style={[styles.button, button.wide && styles.zeroButton]}
                        labelStyle={styles.buttonLabel}
                        onPress={() => handleButtonPress(button.value)}
                        {...getButtonColors(button.type)}
                      >
                        {button.value}
                      </Button>
                    )
                  ))}
                </View>
              ))}
            </View>
          </Surface>

          <Portal>
            <Snackbar
              visible={snackbarVisible}
              onDismiss={() => setSnackbarVisible(false)}
              duration={2500}
              action={{
                label: 'OK',
                onPress: () => setSnackbarVisible(false),
              }}
            >
              Nao e possivel dividir por zero.
            </Snackbar>
          </Portal>

          <StatusBar style="light" />
        </View>
      </SafeAreaView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  appbar: {
    backgroundColor: theme.colors.background,
  },
  appbarTitle: {
    fontWeight: '700',
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 14,
    paddingBottom: 34,
  },
  calculator: {
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: 'flex-end',
  },
  display: {
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 6,
    paddingBottom: 24,
  },
  displayHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  operatorBadge: {
    backgroundColor: theme.colors.secondary,
    color: theme.colors.background,
    fontWeight: '700',
  },
  badgePlaceholder: {
    height: 34,
    width: 34,
  },
  expression: {
    color: '#aeb4c0',
    textAlign: 'right',
  },
  displayText: {
    color: theme.colors.onSurface,
    fontWeight: '700',
    letterSpacing: 0,
    textAlign: 'right',
    lineHeight: 88,
  },
  divider: {
    backgroundColor: '#252932',
    marginBottom: 14,
  },
  keyboard: {
    gap: 12,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 32,
    justifyContent: 'center',
    minHeight: 70,
  },
  zeroButton: {
    flex: 2.08,
  },
  buttonLabel: {
    fontSize: 24,
    fontWeight: '700',
    marginVertical: 10,
  },
  actionButtonLabel: {
    fontSize: 18,
    fontWeight: '700',
    marginVertical: 10,
  },
});
