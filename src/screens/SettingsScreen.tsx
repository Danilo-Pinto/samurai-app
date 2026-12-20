import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useApi } from '../api';
import { theme } from '../theme';

export default function SettingsScreen() {
  const api = useApi();
  const [value, setValue] = useState(api.apiUrl);
  const [saved, setSaved] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  async function save() {
    await api.setApiUrl(value);
    setSaved(true);
  }

  async function test() {
    setTestResult('Testing…');
    try {
      const response = await fetch(`${value.trim().replace(/\/+$/, '')}/types`);
      setTestResult(
        response.ok
          ? 'Connection OK — the API answered.'
          : `The server answered ${response.status}.`,
      );
    } catch {
      setTestResult('Could not reach that address. Check the IP, port and Wi-Fi network.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>samurai-source server</Text>
      <Text style={styles.muted}>
        The app reads everything from your samurai-source API. Run it on your computer
        (npm start, port 3333) and put its address here. On a physical phone use the
        computer&apos;s Wi-Fi address, for example http://192.168.0.10:3333. The Android
        emulator reaches the host at http://10.0.2.2:3333.
      </Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(text) => {
          setValue(text);
          setSaved(false);
          setTestResult(null);
        }}
        placeholder="http://192.168.0.10:3333"
        placeholderTextColor={theme.muted}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
      <View style={styles.row}>
        <Pressable style={styles.button} onPress={save}>
          <Text style={styles.buttonText}>{saved ? 'Saved ✓' : 'Save'}</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.buttonAlt]} onPress={test}>
          <Text style={styles.buttonText}>Test connection</Text>
        </Pressable>
      </View>
      {testResult ? <Text style={styles.muted}>{testResult}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, padding: 16, gap: 14 },
  heading: { color: theme.text, fontSize: 20, fontWeight: '800' },
  muted: { color: theme.muted, lineHeight: 21 },
  input: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    padding: 14,
    color: theme.text,
    fontSize: 16,
  },
  row: { flexDirection: 'row', gap: 10 },
  button: {
    backgroundColor: theme.accent,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonAlt: { backgroundColor: theme.surfaceAlt },
  buttonText: { color: '#fff', fontWeight: '700' },
});
