import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, SafeAreaView, KeyboardAvoidingView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { SpaceGrotesk_400Regular, SpaceGrotesk_500Medium, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';

const FILTERS = ['All', 'Active', 'Done'];
const PRIORITIES = ['high', 'medium', 'low'];

const formatDate = () => {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
    ' · ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const PRIORITY_EMOJI = { high: '🔴', medium: '🟠', low: '🟢' };
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export default function App() {
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    ArchivoBlack_400Regular,
  });

  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState('medium');
  const [filter, setFilter] = useState('All');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const loadTodos = async () => {
      try {
        const stored = await AsyncStorage.getItem('nb-todos');
        if (stored) setTodos(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load todos', e);
      } finally {
        setIsReady(true);
      }
    };
    loadTodos();
  }, []);

  useEffect(() => {
    if (isReady) {
      AsyncStorage.setItem('nb-todos', JSON.stringify(todos));
    }
  }, [todos, isReady]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos(prev => [{ id: Date.now(), text, priority, completed: false, date: formatDate() }, ...prev]);
    setInput('');
  };

  const toggle = id => setTodos(p => p.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const remove = id => setTodos(p => p.filter(t => t.id !== id));
  const clearDone = () => setTodos(p => p.filter(t => !t.completed));

  if (!fontsLoaded || !isReady) {
    return <View style={styles.loadingContainer}><Text>Loading...</Text></View>;
  }

  const filtered = todos
    .filter(t => {
      if (filter === 'Active') return !t.completed;
      if (filter === 'Done')   return t.completed;
      return true;
    })
    .sort((a: any, b: any) =>
      PRIORITY_ORDER[a.priority as keyof typeof PRIORITY_ORDER] -
      PRIORITY_ORDER[b.priority as keyof typeof PRIORITY_ORDER]
    );

  const doneCount = todos.filter(t => t.completed).length;
  const activeCount = todos.filter(t => !t.completed).length;
  const progress = todos.length ? Math.round((doneCount / todos.length) * 100) : 0;
  const countFor = f => f === 'All' ? todos.length : f === 'Active' ? activeCount : doneCount;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior="height" style={{flex: 1}}>
        <ScrollView style={styles.app} contentContainerStyle={styles.appContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTag}>
              <Text style={styles.headerTagText}>✦ Task Manager</Text>
            </View>
            <Text style={styles.headerTitle}>MY TODO</Text>
            <Text style={styles.headerTitle}><Text style={styles.redText}>LIST.</Text></Text>
            <Text style={styles.headerSub}>Stay brutal. Stay productive.</Text>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={[styles.statPill, styles.statDefault]}>
              <Text style={styles.statNumDefault}>{todos.length}</Text>
              <Text style={styles.statLabelDefault}>Total</Text>
            </View>
            <View style={[styles.statPill, styles.statActive]}>
              <Text style={styles.statNumActive}>{activeCount}</Text>
              <Text style={styles.statLabelActive}>Active</Text>
            </View>
            <View style={[styles.statPill, styles.statDone]}>
              <Text style={styles.statNumDone}>{doneCount}</Text>
              <Text style={styles.statLabelDone}>Done</Text>
            </View>
          </View>

          {/* Main Card */}
          <View style={styles.card}>
            {/* Input Section */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>+ Add new task</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.todoInput}
                  placeholder="What needs to be done?"
                  placeholderTextColor="#999"
                  value={input}
                  onChangeText={setInput}
                  onSubmitEditing={addTodo}
                />
                <TouchableOpacity style={styles.addBtn} onPress={addTodo}>
                  <Text style={styles.addBtnText}>ADD →</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Priority Selector */}
            <View style={styles.priorityRow}>
              {PRIORITIES.map(p => {
                const isSel = priority === p;
                const bgColor = isSel ? (p === 'high' ? '#ff3f3f' : p === 'medium' ? '#ff6b35' : '#2dce89') : '#fafaf5';
                const textColor = isSel ? '#fafaf5' : '#0a0a0a';
                return (
                  <TouchableOpacity key={p} style={[styles.priorityBtn, { backgroundColor: bgColor }]} onPress={() => setPriority(p)}>
                    <Text style={[styles.priorityBtnText, { color: textColor }]}>{PRIORITY_EMOJI[p as keyof typeof PRIORITY_EMOJI]} {p}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.divider} />

            {/* Progress */}
            {todos.length > 0 && (
              <View style={styles.progressSection}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressHeaderText}>Progress</Text>
                  <Text style={styles.progressHeaderText}>{progress}%</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
              </View>
            )}

            {/* Filter Row */}
            <View style={styles.filterRow}>
              {FILTERS.map((f, i) => {
                const isActive = filter === f;
                return (
                  <TouchableOpacity key={f} style={[styles.filterBtn, isActive && styles.filterBtnActive, i < FILTERS.length - 1 && styles.filterBtnBorder]} onPress={() => setFilter(f)}>
                    <Text style={[styles.filterBtnText, isActive && styles.filterBtnTextActive]}>{f}</Text>
                    <View style={[styles.countBadge, isActive && styles.countBadgeActive]}>
                      <Text style={[styles.countBadgeText, isActive && styles.countBadgeTextActive]}>{countFor(f)}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Todo List */}
            <View style={styles.todoList}>
              {filtered.length === 0 ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyIcon}>{filter === 'Done' ? '🎉' : '📋'}</Text>
                  <Text style={styles.emptyText}>{filter === 'Done' ? 'Nothing done yet' : 'No tasks here'}</Text>
                </View>
              ) : (
                filtered.map((todo: any) => {
                  const stripColor = todo.priority === 'high' ? '#ff3f3f' : todo.priority === 'medium' ? '#ff6b35' : '#2dce89';
                  return (
                    <View key={todo.id} style={[styles.todoItem, todo.completed && styles.todoItemCompleted]}>
                      <View style={[styles.priorityStrip, { backgroundColor: stripColor }]} />
                      
                      <TouchableOpacity style={[styles.nbCheckbox, todo.completed && styles.nbCheckboxChecked]} onPress={() => toggle(todo.id)}>
                        {todo.completed && <Text style={styles.checkMark}>✓</Text>}
                      </TouchableOpacity>

                      <View style={styles.todoBody}>
                        <Text style={[styles.todoText, todo.completed && styles.todoTextCompleted]}>{todo.text}</Text>
                        <View style={styles.todoMeta}>
                          <View style={[styles.priorityTag, { backgroundColor: stripColor }]}>
                            <Text style={styles.priorityTagText}>{todo.priority}</Text>
                          </View>
                          <Text style={styles.todoDate}>{todo.date}</Text>
                        </View>
                      </View>

                      <TouchableOpacity style={styles.deleteBtn} onPress={() => remove(todo.id)}>
                        <Text style={styles.deleteBtnText}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </View>

            {/* Footer */}
            {todos.length > 0 && (
              <View style={styles.footerRow}>
                <Text style={styles.remainingTxt}>
                  <Text style={styles.remainingBold}>{activeCount}</Text> task{activeCount !== 1 ? 's' : ''} left
                </Text>
                {doneCount > 0 && (
                  <TouchableOpacity style={styles.clearBtn} onPress={clearDone}>
                    <Text style={styles.clearBtnText}>Clear done ✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffe135' },
  container: { flex: 1, backgroundColor: '#ffe135' },
  app: { flex: 1 },
  appContent: { padding: 20, paddingBottom: 60, maxWidth: 660, alignSelf: 'center', width: '100%' },
  
  header: { marginBottom: 32, marginTop: 20 },
  headerTag: { backgroundColor: '#0a0a0a', paddingVertical: 4, paddingHorizontal: 12, alignSelf: 'flex-start', marginBottom: 12 },
  headerTagText: { color: '#ffe135', fontFamily: 'ArchivoBlack_400Regular', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase' },
  headerTitle: { fontFamily: 'ArchivoBlack_400Regular', fontSize: 44, lineHeight: 48, letterSpacing: -1, textTransform: 'uppercase', color: '#0a0a0a' },
  redText: { color: '#ff3f3f' },
  headerSub: { fontFamily: 'SpaceGrotesk_500Medium', fontSize: 15, marginTop: 10, color: '#0a0a0a', opacity: 0.7 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statPill: { flex: 1, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', borderWidth: 2.5, borderColor: '#0a0a0a', shadowColor: '#0a0a0a', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  statDefault: { backgroundColor: '#fafaf5' },
  statActive: { backgroundColor: '#3b5bdb' },
  statDone: { backgroundColor: '#2dce89' },
  statNumDefault: { fontFamily: 'ArchivoBlack_400Regular', fontSize: 32, color: '#0a0a0a' },
  statLabelDefault: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4, color: '#0a0a0a' },
  statNumActive: { fontFamily: 'ArchivoBlack_400Regular', fontSize: 32, color: '#fafaf5' },
  statLabelActive: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4, color: '#fafaf5' },
  statNumDone: { fontFamily: 'ArchivoBlack_400Regular', fontSize: 32, color: '#fafaf5' },
  statLabelDone: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4, color: '#fafaf5' },

  card: { backgroundColor: '#fafaf5', borderWidth: 2.5, borderColor: '#0a0a0a', padding: 24, shadowColor: '#0a0a0a', shadowOffset: { width: 8, height: 8 }, shadowOpacity: 1, shadowRadius: 0, elevation: 8 },
  
  inputSection: { marginBottom: 20 },
  inputLabel: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, color: '#0a0a0a' },
  inputRow: { flexDirection: 'row', alignItems: 'stretch' },
  todoInput: { flex: 1, borderWidth: 2.5, borderColor: '#0a0a0a', borderRightWidth: 0, backgroundColor: '#fafaf5', paddingVertical: 13, paddingHorizontal: 16, fontFamily: 'SpaceGrotesk_500Medium', fontSize: 15, color: '#0a0a0a' },
  addBtn: { backgroundColor: '#0a0a0a', borderWidth: 2.5, borderColor: '#0a0a0a', paddingVertical: 13, paddingHorizontal: 22, justifyContent: 'center' },
  addBtnText: { color: '#ffe135', fontFamily: 'ArchivoBlack_400Regular', fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' },

  priorityRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  priorityBtn: { flex: 1, paddingVertical: 10, borderWidth: 2.5, borderColor: '#0a0a0a', alignItems: 'center', shadowColor: '#0a0a0a', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  priorityBtnText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },

  divider: { height: 3, backgroundColor: '#0a0a0a', marginHorizontal: -24, marginBottom: 24 },

  progressSection: { marginBottom: 20 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressHeaderText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: '#0a0a0a' },
  progressTrack: { height: 12, backgroundColor: '#fafaf5', borderWidth: 2.5, borderColor: '#0a0a0a', shadowColor: '#0a0a0a', shadowOffset: { width: 2, height: 2 }, shadowOpacity: 1, shadowRadius: 0, elevation: 2 },
  progressFill: { height: '100%', backgroundColor: '#0a0a0a' },

  filterRow: { flexDirection: 'row', marginBottom: 20, borderWidth: 2.5, borderColor: '#0a0a0a', shadowColor: '#0a0a0a', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  filterBtn: { flex: 1, paddingVertical: 10, paddingHorizontal: 4, backgroundColor: '#fafaf5', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  filterBtnBorder: { borderRightWidth: 2.5, borderColor: '#0a0a0a' },
  filterBtnActive: { backgroundColor: '#0a0a0a' },
  filterBtnText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: '#0a0a0a' },
  filterBtnTextActive: { color: '#ffe135' },
  countBadge: { backgroundColor: 'rgba(0,0,0,0.1)', paddingHorizontal: 6, paddingVertical: 2, marginLeft: 4 },
  countBadgeActive: { backgroundColor: 'rgba(255,225,53,0.25)' },
  countBadgeText: { fontSize: 10, fontFamily: 'SpaceGrotesk_700Bold', color: '#0a0a0a' },
  countBadgeTextActive: { color: '#ffe135' },

  todoList: { gap: 10 },
  todoItem: { flexDirection: 'row', alignItems: 'center', borderWidth: 2.5, borderColor: '#0a0a0a', backgroundColor: '#fafaf5', paddingVertical: 14, paddingHorizontal: 16, shadowColor: '#0a0a0a', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  todoItemCompleted: { opacity: 0.5 },
  priorityStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
  nbCheckbox: { width: 22, height: 22, borderWidth: 2.5, borderColor: '#0a0a0a', backgroundColor: '#fafaf5', alignItems: 'center', justifyContent: 'center', shadowColor: '#0a0a0a', shadowOffset: { width: 2, height: 2 }, shadowOpacity: 1, shadowRadius: 0, elevation: 2, marginRight: 12 },
  nbCheckboxChecked: { backgroundColor: '#0a0a0a' },
  checkMark: { color: '#ffe135', fontFamily: 'ArchivoBlack_400Regular', fontSize: 12 },
  todoBody: { flex: 1 },
  todoText: { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 15, color: '#0a0a0a', lineHeight: 21 },
  todoTextCompleted: { textDecorationLine: 'line-through' },
  todoMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
  priorityTag: { paddingHorizontal: 7, paddingVertical: 2, borderWidth: 1.5, borderColor: '#0a0a0a' },
  priorityTagText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1, color: '#fafaf5' },
  todoDate: { fontFamily: 'SpaceGrotesk_500Medium', fontSize: 10, color: '#0a0a0a', opacity: 0.6 },
  deleteBtn: { width: 34, height: 34, borderWidth: 2.5, borderColor: '#0a0a0a', backgroundColor: '#fafaf5', alignItems: 'center', justifyContent: 'center', shadowColor: '#0a0a0a', shadowOffset: { width: 2, height: 2 }, shadowOpacity: 1, shadowRadius: 0, elevation: 2, marginLeft: 12 },
  deleteBtnText: { color: '#0a0a0a', fontFamily: 'ArchivoBlack_400Regular', fontSize: 16 },

  empty: { alignItems: 'center', paddingVertical: 48, borderWidth: 2.5, borderColor: '#0a0a0a', borderStyle: 'dashed', marginTop: 4 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, color: '#0a0a0a', opacity: 0.5 },

  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, paddingTop: 16, borderTopWidth: 2.5, borderColor: '#0a0a0a' },
  remainingTxt: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: '#0a0a0a', opacity: 0.6 },
  remainingBold: { color: '#3b5bdb', opacity: 1 },
  clearBtn: { backgroundColor: '#fafaf5', borderWidth: 2.5, borderColor: '#0a0a0a', paddingVertical: 6, paddingHorizontal: 16, shadowColor: '#0a0a0a', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0, elevation: 4 },
  clearBtnText: { fontFamily: 'SpaceGrotesk_700Bold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, color: '#ff3f3f' }
});
