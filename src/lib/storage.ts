import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'hearix.v1.';

export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
