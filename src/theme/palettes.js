export const themePalettes = {
  sand: {
    id: 'sand',
    name: '暖砂',
    colors: {
      background: '#f7f1e8',
      surface: '#fff9f0',
      surfaceAlt: '#f0dfcf',
      text: '#22150d',
      textMuted: '#6a5345',
      accent: '#c4682e',
      accentSoft: '#f1e1d4',
      border: '#eadbcb',
      success: '#4f7a56',
      danger: '#b14e35',
      tabIcon: '#8d6a54',
      tabActive: '#22150d'
    }
  },
  matcha: {
    id: 'matcha',
    name: '抹茶',
    colors: {
      background: '#eef4ea',
      surface: '#fbfdf8',
      surfaceAlt: '#dfe9d7',
      text: '#1f2a1d',
      textMuted: '#5d6b58',
      accent: '#6d8b4f',
      accentSoft: '#d7e5c8',
      border: '#ccdabb',
      success: '#4d7d55',
      danger: '#b45f43',
      tabIcon: '#728067',
      tabActive: '#1f2a1d'
    }
  },
  ocean: {
    id: 'ocean',
    name: '海盐',
    colors: {
      background: '#eef6f8',
      surface: '#fbfeff',
      surfaceAlt: '#dcecf1',
      text: '#10252e',
      textMuted: '#57707a',
      accent: '#2f8ba8',
      accentSoft: '#d1e9f0',
      border: '#c6e0e8',
      success: '#3e7e71',
      danger: '#bf6550',
      tabIcon: '#5f7f89',
      tabActive: '#10252e'
    }
  },
  berry: {
    id: 'berry',
    name: '莓果',
    colors: {
      background: '#f8eef3',
      surface: '#fff9fc',
      surfaceAlt: '#f2dce7',
      text: '#2c1220',
      textMuted: '#705362',
      accent: '#b34d76',
      accentSoft: '#f1d5e2',
      border: '#ead0dc',
      success: '#577a58',
      danger: '#b4504f',
      tabIcon: '#8d6878',
      tabActive: '#2c1220'
    }
  },
  graphite: {
    id: 'graphite',
    name: '石墨',
    colors: {
      background: '#f1f2f4',
      surface: '#ffffff',
      surfaceAlt: '#dde1e6',
      text: '#16181c',
      textMuted: '#5f6670',
      accent: '#3f6db2',
      accentSoft: '#d6dff0',
      border: '#d3d8df',
      success: '#4b7a60',
      danger: '#b85549',
      tabIcon: '#737a83',
      tabActive: '#16181c'
    }
  }
};

export const defaultThemeId = 'sand';
export const themeOptions = Object.values(themePalettes).map((entry) => ({ id: entry.id, name: entry.name }));