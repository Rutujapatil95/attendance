import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from 'react-native';

import { addDoc, collection, Timestamp, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../firebase';
export default function Home() {
  const [attendanceState, setAttendanceState] = useState({
    status: 'Not checked in',
    checkInTime: null,
    checkOutTime: null,
    checkInTimestamp: null,
  });

  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const userEmail = auth.currentUser?.email || 'Employee';

  useEffect(() => {
    const q = query(
      collection(db, 'attendance'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('checkIn', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const records = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setAttendanceHistory(records);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const checkIn = async () => {
    try {
      const timestamp = Timestamp.now();
      await addDoc(collection(db, 'attendance'), {
        userId: auth.currentUser.uid,
        checkIn: timestamp,
        checkOut: null,
      });

      setAttendanceState({
        status: 'Checked in',
        checkInTime: timestamp.toDate().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        checkOutTime: null,
        checkInTimestamp: timestamp,
      });
    } catch (err) {
      alert(err.message);
    }
  };

  const checkOut = async () => {
    try {
      if (!attendanceState.checkInTimestamp) {
        alert('Please check in first.');
        return;
      }

      const timestamp = Timestamp.now();
      await addDoc(collection(db, 'attendance'), {
        userId: auth.currentUser.uid,
        checkIn: attendanceState.checkInTimestamp,
        checkOut: timestamp,
      });

      setAttendanceState(prev => ({
        ...prev,
        status: 'Checked out',
        checkOutTime: timestamp.toDate().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.smallLabel}>Good Day</Text>
        <Text style={styles.userName}>{userEmail}</Text>
        <Text style={styles.subtext}>
          Mark your attendance and monitor your check-in status.
        </Text>
      </View>

      <View style={styles.dashboardCard}>
        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>Status</Text>
          <Text style={styles.statusValue}>{attendanceState.status}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.metricCard, styles.metricBlue]}>
            <Text style={styles.metricLabel}>Check In</Text>
            <Text style={styles.metricValue}>
              {attendanceState.checkInTime || '--:--'}
            </Text>
          </View>
          <View style={[styles.metricCard, styles.metricGreen]}>
            <Text style={styles.metricLabel}>Check Out</Text>
            <Text style={styles.metricValue}>
              {attendanceState.checkOutTime || '--:--'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actionsCard}>
        <Text style={styles.actionsTitle}>Quick Actions</Text>
        <Text style={styles.actionsSubtitle}>
          Tap the button below to record your attendance instantly.
        </Text>

        <TouchableOpacity
          style={[styles.actionButton, styles.checkInButton]}
          onPress={checkIn}
        >
          <Text style={styles.buttonText}>Check In</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.checkOutButton]}
          onPress={checkOut}
        >
          <Text style={styles.buttonText}>Check Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.noteCard}>
        <Text style={styles.noteTitle}>Attendance Notes</Text>
        <Text style={styles.noteText}>
          Your attendance records are kept securely in the system. Please make
          sure to check in before starting your shift.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#eef2f7',
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    backgroundColor: '#2463ea',
    borderRadius: 28,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  smallLabel: {
    color: '#c5d7ff',
    fontSize: 14,
    marginBottom: 8,
  },
  userName: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtext: {
    color: '#dbe4ff',
    fontSize: 15,
    lineHeight: 22,
  },
  dashboardCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  statusCard: {
    backgroundColor: '#f4f9ff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
  },
  statusLabel: {
    color: '#7d8fa8',
    fontSize: 13,
    marginBottom: 6,
  },
  statusValue: {
    color: '#1c2247',
    fontSize: 22,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    borderRadius: 18,
    padding: 18,
    marginRight: 12,
  },
  metricBlue: {
    backgroundColor: '#e8f1ff',
  },
  metricGreen: {
    backgroundColor: '#f3fee7',
    marginRight: 0,
  },
  metricLabel: {
    color: '#5f728f',
    fontSize: 13,
    marginBottom: 6,
  },
  metricValue: {
    color: '#15233a',
    fontSize: 24,
    fontWeight: '700',
  },
  actionsCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 22,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  actionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2944',
    marginBottom: 8,
  },
  actionsSubtitle: {
    color: '#64748b',
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  actionButton: {
    height: 58,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  checkInButton: {
    backgroundColor: '#3f80ff',
  },
  checkOutButton: {
    backgroundColor: '#1cb688',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  noteCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 22,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    color: '#1f2944',
  },
  noteText: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
});
