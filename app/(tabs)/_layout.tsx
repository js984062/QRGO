import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="coinsa.db">
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} /> 

        <Stack.Screen name="index1" options={{ headerShown: false }} />
        <Stack.Screen name="explore" options={{headerShown: false }} />
        <Stack.Screen name="export" options={{headerShown: false }} />
        <Stack.Screen name="scaner" options={{ headerShown: false }} />

        <Stack.Screen name="index2_listado" options={{ headerShown: false }} />
        <Stack.Screen name="listado" options={{ headerShown: false }} />
        <Stack.Screen name="ubicacion_listado" options={{ headerShown: false }} />
        <Stack.Screen name="agregar_listado" options={{ headerShown: false }} />

        <Stack.Screen name="index3_empaque" options={{ headerShown: false }} />
        <Stack.Screen name="empaque" options={{ headerShown: false }} />
        <Stack.Screen name="ubicacion_empaque" options={{ headerShown: false }} />
        <Stack.Screen name="agregar_empaque" options={{ headerShown: false }} />

        <Stack.Screen name="index4_generarqr" options={{ headerShown: false }} />
        <Stack.Screen name="agregar_generarqr4" options={{ headerShown: false }} />
        <Stack.Screen name="agregar_generarqr5" options={{ headerShown: false }} />
        <Stack.Screen name="agregar_qr" options={{ headerShown: false }} />


      </Stack>
    </SQLiteProvider>
  );
}

{/*
inicio = de la aplicacion, para seleccionar inventario o listado

index1 = inicio de inventario, selecciona cargar/descargar e iniciar inventario o descargar
explore =
  
  
  */}
//BARRA DE NAVEGACION, 3 BOTONES
{/*
import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs //BARRA DE NAVEGACION
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'INDICE',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'INVENTARIO',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
            <Tabs.Screen
        name="export"
        options={{
          title: 'UBICACION',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
*/}