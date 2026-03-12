import { Pressable, StyleSheet, Text, View } from 'react-native';

export function SectionCard({ eyebrow, title, description, actionLabel, onPress, children, tone = 'sand' }) {
  return (
    <View style={[styles.card, tone === 'clay' ? styles.cardClay : styles.cardSand]}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
      {children}
      {actionLabel ? (
        <Pressable style={styles.button} onPress={onPress}>
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    padding: 20,
    gap: 10,
    shadowColor: '#48352a',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  cardSand: {
    backgroundColor: '#fff9f0',
  },
  cardClay: {
    backgroundColor: '#f0dfcf',
  },
  eyebrow: {
    color: '#8f5b35',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#24170f',
    fontSize: 24,
    fontWeight: '700',
  },
  description: {
    color: '#5e4638',
    fontSize: 15,
    lineHeight: 22,
  },
  button: {
    marginTop: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#24170f',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 999,
  },
  buttonText: {
    color: '#fff8f1',
    fontSize: 14,
    fontWeight: '700',
  },
});
