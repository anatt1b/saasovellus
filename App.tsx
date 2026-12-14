import { useState } from 'react'
import { StyleSheet, Text, View, TextInput, Button } from 'react-native'

// API-avain luetaan .env-tiedostosta
const apiKey = process.env.EXPO_PUBLIC_WEATHER_API_KEY

// Palauttaa pukeutumisvinkin lämpötilan mukaan
const getClothingTip = (temp: number) => {
  if (temp < -10) return 'Tosi kylmä! Toppatakki, pipo ja lapaset.'
  if (temp < 0) return 'Pakkasta. Talvitakki ja pipo.'
  if (temp < 10) return 'Viileää. Välikausitakki.'
  if (temp < 20) return 'Leutoa. Huppari tai kevyt takki riittää.'
  return 'Lämmintä! T-paita ja shortsit.'
}

export default function App() {
  const [city, setCity] = useState('')
  const [temp, setTemp] = useState<number | null>(null)
  const [description, setDescription] = useState('')
  // Virheilmoitus (tyhjä = ei virhettä)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSearch = async () => {
    // Tyhjällä kentällä ei haeta mitään
    if (city.trim() === '') {
      setErrorMessage('Kirjoita kaupungin nimi.')
      return
    }

    const url =
      `https://api.openweathermap.org/data/2.5/weather` +
      `?q=${encodeURIComponent(city)}` +
      `&appid=${apiKey}` +
      `&units=metric` +
      `&lang=fi`

    try {
      const response = await fetch(url)
      const data = await response.json()

      // Jos kaupunkia ei löytynyt, API palauttaa virhekoodin
      if (!response.ok) {
        setErrorMessage('Kaupunkia ei löytynyt.')
        setTemp(null)
        return
      }

      // Haku onnistui
      setErrorMessage('')
      setTemp(data.main.temp)
      setDescription(data.weather[0].description)
    } catch {
      // Esim. ei nettiyhteyttä
      setErrorMessage('Haku epäonnistui. Tarkista nettiyhteys.')
      setTemp(null)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sääsovellus</Text>

      <TextInput
        style={styles.input}
        placeholder="Kirjoita kaupunki, esim. Oulu"
        value={city}
        onChangeText={setCity}
      />

      <Button title="Hae sää" onPress={handleSearch} />

      {/* Virheilmoitus näytetään vain, jos sellainen on */}
      {errorMessage !== '' && <Text style={styles.error}>{errorMessage}</Text>}

      {/* Tulos näytetään vain, jos sää on haettu */}
      {temp !== null && (
        <View style={styles.result}>
          <Text style={styles.temp}>{Math.round(temp)} °C</Text>
          <Text style={styles.description}>{description}</Text>
          <Text style={styles.tip}>{getClothingTip(temp)}</Text>
        </View>
      )}
    </View>
  )
}

// Ulkoasu
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 10 },
  error: { color: 'red', textAlign: 'center', marginTop: 10 },
  result: { marginTop: 30, alignItems: 'center' },
  temp: { fontSize: 48, fontWeight: 'bold' },
  description: { fontSize: 20, marginBottom: 10 },
  tip: { fontSize: 16, textAlign: 'center' },
})