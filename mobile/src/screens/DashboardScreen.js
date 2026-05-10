import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { BookOpen, LogOut } from 'lucide-react-native';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      if (user?.role === 'student') {
        const { data } = await api.get('/enrollments/my');
        setCourses(data.enrollments || []);
      } else if (user?.role === 'teacher') {
        const { data } = await api.get('/courses?teacher=me');
        setCourses(data.courses || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const isStudent = user?.role === 'student';
    const course = isStudent ? item.course : item;
    
    if (!course) return null;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.courseTitle} numberOfLines={1}>{course.title}</Text>
          <View style={[styles.badge, isStudent && item.status === 'completed' ? styles.badgeSuccess : styles.badgePrimary]}>
            <Text style={styles.badgeText}>{isStudent ? item.status : course.status}</Text>
          </View>
        </View>
        <Text style={styles.courseDesc} numberOfLines={2}>{course.description}</Text>
        
        {isStudent && (
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progress</Text>
              <Text style={styles.progressValue}>{item.progress}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${item.progress}%` }]} />
            </View>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]}</Text>
          <Text style={styles.role}>{user?.role?.toUpperCase()}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <LogOut color="#f87171" size={20} />
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>{user?.role === 'student' ? 'My Enrollments' : 'My Courses'}</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#6366f1" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={courses}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <BookOpen color="#64748b" size={48} />
              <Text style={styles.emptyTitle}>No courses found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, paddingTop: 60, backgroundColor: '#0a0a1a' },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  role: { fontSize: 12, color: '#a5b4fc', marginTop: 4, fontWeight: '600' },
  logoutBtn: { padding: 8, backgroundColor: '#2a0a0a', borderRadius: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', paddingHorizontal: 24, marginTop: 24, marginBottom: 16 },
  listContent: { paddingHorizontal: 24, paddingBottom: 40, gap: 16 },
  card: { backgroundColor: '#161631', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#3d3d6b' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  courseTitle: { fontSize: 16, fontWeight: 'bold', color: '#fff', flex: 1, marginRight: 12 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgePrimary: { backgroundColor: 'rgba(99, 102, 241, 0.2)' },
  badgeSuccess: { backgroundColor: 'rgba(34, 197, 94, 0.2)' },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: '#c7d2fe', textTransform: 'capitalize' },
  courseDesc: { fontSize: 14, color: '#94a3b8', marginBottom: 16 },
  progressContainer: { marginTop: 8 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  progressLabel: { fontSize: 12, color: '#64748b' },
  progressValue: { fontSize: 12, color: '#818cf8', fontWeight: 'bold' },
  progressBarBg: { height: 6, backgroundColor: '#1e1e3f', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#6366f1', borderRadius: 3 },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60 },
  emptyTitle: { color: '#94a3b8', marginTop: 16, fontSize: 16 }
});
