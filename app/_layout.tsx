import { Tabs } from 'expo-router';

export default function RootLayout() {
  return (
    <Tabs
      screenOptions={{
        headerTitleAlign: 'center',
        tabBarActiveTintColor: '#9a5317',
        tabBarInactiveTintColor: '#8c857d',
        tabBarStyle: {
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: '#fffaf4',
          borderTopColor: '#eadcc8',
        },
        headerStyle: {
          backgroundColor: '#fffaf4',
        },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '首页',
          tabBarLabel: '首页',
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: '历史声报',
          tabBarLabel: '历史',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: '设置',
          tabBarLabel: '设置',
        }}
      />
    </Tabs>
  );
}
