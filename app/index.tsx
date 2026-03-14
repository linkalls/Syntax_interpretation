import { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, Button, Text, ActivityIndicator, ScrollView, Switch, useColorScheme } from 'react-native';

const INITIAL_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

export default function App() {
  const [apiKey, setApiKey] = useState(INITIAL_API_KEY);
  const [modelName, setModelName] = useState('gpt-5-mini');
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [enableTranslation, setEnableTranslation] = useState(true);

  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  const analyzeSyntax = async () => {
    if (!inputText.trim()) return;
    if (!apiKey.trim()) {
      setResult({ error: "Please enter your OpenAI API Key." });
      return;
    }

    setIsLoading(true);
    setResult(null);

    const prompt = `
      You are an expert English syntax analyzer. Analyze the following sentence and break it down into S (Subject), V (Verb), O (Object), C (Complement), and M (Modifier).
      Also, identify the dependency relationships (what modifies what).

      Sentence: "${inputText}"

      ${enableTranslation ? 'Also, provide a natural Japanese translation of the sentence.' : ''}

      Output ONLY a JSON object with the following structure, nothing else:
      {
        "tokens": [
          {"word": "word1", "role": "S/V/O/C/M/None", "modifies": "index of the word it modifies or null", "meaning": "japanese meaning"}
        ],
        "translation": "Japanese translation if requested, otherwise null",
        "explanation": "Brief explanation of the sentence structure in Japanese"
      }
    `;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelName,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
          response_format: { type: "json_object" }
        })
      });

      const data = await response.json();

      if (data.error) {
          throw new Error(data.error.message || 'API Error');
      }

      const parsedResult = JSON.parse(data.choices[0].message.content);
      setResult(parsedResult);

    } catch (error) {
      console.error(error);
      setResult({ error: error.message || "Failed to analyze syntax. Check API Key or Network." });
    } finally {
      setIsLoading(false);
    }
  };

  const getColorForRole = (role) => {
    switch(role) {
      case 'S': return '#ef4444'; // Red
      case 'V': return '#3b82f6'; // Blue
      case 'O': return '#10b981'; // Green
      case 'C': return '#f59e0b'; // Yellow
      case 'M': return '#8b5cf6'; // Purple
      default: return isDarkMode ? '#d1d5db' : '#4b5563'; // Gray
    }
  };

  return (
    <ScrollView style={[styles.container, isDarkMode ? styles.darkContainer : styles.lightContainer]} contentContainerStyle={styles.contentContainer}>
      <Text style={[styles.title, isDarkMode ? styles.darkText : styles.lightText]}>Syntax Analyzer</Text>

      <View style={styles.settingsContainer}>
         <Text style={[styles.label, isDarkMode ? styles.darkText : styles.lightText]}>OpenAI API Key</Text>
         <TextInput
            style={[styles.input, isDarkMode ? styles.darkInput : styles.lightInput, isDarkMode ? styles.darkText : styles.lightText, { minHeight: 40 }]}
            placeholder="sk-..."
            placeholderTextColor={isDarkMode ? '#9ca3af' : '#6b7280'}
            value={apiKey}
            onChangeText={setApiKey}
            secureTextEntry
         />

         <Text style={[styles.label, isDarkMode ? styles.darkText : styles.lightText]}>Model Name</Text>
         <TextInput
            style={[styles.input, isDarkMode ? styles.darkInput : styles.lightInput, isDarkMode ? styles.darkText : styles.lightText, { minHeight: 40 }]}
            placeholder="e.g. gpt-5-mini"
            placeholderTextColor={isDarkMode ? '#9ca3af' : '#6b7280'}
            value={modelName}
            onChangeText={setModelName}
         />
      </View>

      <TextInput
        style={[styles.input, isDarkMode ? styles.darkInput : styles.lightInput, isDarkMode ? styles.darkText : styles.lightText]}
        multiline
        numberOfLines={4}
        placeholder="Enter an English sentence..."
        placeholderTextColor={isDarkMode ? '#9ca3af' : '#6b7280'}
        value={inputText}
        onChangeText={setInputText}
      />

      <View style={styles.optionsContainer}>
        <Text style={[isDarkMode ? styles.darkText : styles.lightText]}>Include Translation (Japanese)</Text>
        <Switch
          value={enableTranslation}
          onValueChange={setEnableTranslation}
        />
      </View>

      <Button title="Analyze Syntax" onPress={analyzeSyntax} disabled={isLoading || !inputText} />

      {isLoading && <ActivityIndicator style={styles.loader} size="large" color="#3b82f6" />}

      {result && result.error && (
        <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Error: {result.error}</Text>
        </View>
      )}

      {result && !result.error && (
        <View style={styles.resultContainer}>

          <Text style={[styles.sectionTitle, isDarkMode ? styles.darkText : styles.lightText]}>Tokens (SVOCM)</Text>
          <View style={styles.tokensContainer}>
            {result.tokens && result.tokens.map((token, index) => (
              <View key={index} style={[styles.tokenBadge, { backgroundColor: getColorForRole(token.role) }]}>
                <Text style={styles.tokenText}>{token.word}</Text>
                <Text style={styles.roleText}>{token.role}</Text>
              </View>
            ))}
          </View>

          {result.explanation && (
             <View style={styles.explanationContainer}>
                <Text style={[styles.sectionTitle, isDarkMode ? styles.darkText : styles.lightText]}>Structure Explanation</Text>
                <Text style={[isDarkMode ? styles.darkText : styles.lightText]}>{result.explanation}</Text>
             </View>
          )}

          {enableTranslation && result.translation && (
            <View style={styles.translationContainer}>
              <Text style={[styles.sectionTitle, isDarkMode ? styles.darkText : styles.lightText]}>Japanese Translation</Text>
              <Text style={[isDarkMode ? styles.darkText : styles.lightText]}>{result.translation}</Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
     padding: 20,
     paddingTop: 60,
  },
  lightContainer: {
    backgroundColor: '#f3f4f6',
  },
  darkContainer: {
    backgroundColor: '#111827',
  },
  lightText: {
    color: '#1f2937',
  },
  darkText: {
    color: '#f9fafb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  settingsContainer: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: 'rgba(156, 163, 175, 0.1)',
    borderRadius: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  lightInput: {
    backgroundColor: '#ffffff',
    borderColor: '#d1d5db',
  },
  darkInput: {
    backgroundColor: '#1f2937',
    borderColor: '#374151',
  },
  optionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  loader: {
    marginTop: 20,
  },
  resultContainer: {
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 20,
  },
  tokensContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tokenBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    flexDirection: 'column',
    alignItems: 'center',
    marginRight: 6,
    marginBottom: 6,
  },
  tokenText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  roleText: {
    color: '#ffffff',
    fontSize: 10,
    opacity: 0.8,
    marginTop: 2,
  },
  translationContainer: {
    marginTop: 20,
    padding: 15,
    borderRadius: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  explanationContainer: {
     marginTop: 20,
     padding: 15,
     borderRadius: 8,
     backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  errorContainer: {
      marginTop: 20,
      padding: 15,
      borderRadius: 8,
      backgroundColor: '#fee2e2',
  },
  errorText: {
      color: '#b91c1c',
      fontWeight: 'bold',
  }
});
