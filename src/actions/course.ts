'use server';

import { Course, Lesson, Module } from '@/lib/data';
import { db } from '@/lib/firebase-admin';
import { revalidatePath } from 'next/cache';

export async function getCourses(): Promise<Course[]> {
  try {
    const coursesSnapshot = await db.collection('courses').orderBy('title').get();
    if (coursesSnapshot.empty) {
      return [];
    }
    const courses = coursesSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Course));
    return courses;
  } catch (error) {
    console.error("Error fetching courses from Firestore: ", error);
    return [];
  }
}

export async function getCourseById(id: string): Promise<Course | undefined> {
    try {
        const courseDoc = await db.collection('courses').doc(id).get();
        if (!courseDoc.exists) {
            return undefined;
        }
        const course = { id: courseDoc.id, ...courseDoc.data() } as Course;
        
        const modulesSnapshot = await db.collection('courses').doc(id).collection('modules').orderBy('title').get();
        if (!modulesSnapshot.empty) {
            course.modules = await Promise.all(modulesSnapshot.docs.map(async (moduleDoc) => {
                const moduleData = { id: moduleDoc.id, ...moduleDoc.data() } as Module;
                const lessonsSnapshot = await moduleDoc.ref.collection('lessons').orderBy('title').get();
                moduleData.lessons = lessonsSnapshot.docs.map(lessonDoc => ({ id: lessonDoc.id, ...lessonDoc.data() } as Lesson));
                return moduleData;
            }));
        } else {
             course.modules = [];
        }

        return course;
    } catch (error) {
        console.error(`Error fetching course ${id} from Firestore: `, error);
        return undefined;
    }
}

export async function getModuleById(courseId: string, moduleId: string): Promise<Module | undefined> {
    try {
        const moduleDoc = await db.collection('courses').doc(courseId).collection('modules').doc(moduleId).get();
        if (!moduleDoc.exists) {
            return undefined;
        }
        const moduleData = { id: moduleDoc.id, ...moduleDoc.data() } as Module;
        
        const lessonsSnapshot = await moduleDoc.ref.collection('lessons').orderBy('title').get();
        moduleData.lessons = lessonsSnapshot.docs.map(lessonDoc => ({ id: lessonDoc.id, ...lessonDoc.data() } as Lesson));

        return moduleData;
    } catch (error) {
        console.error(`Error fetching module ${moduleId} from Firestore: `, error);
        return undefined;
    }
}


export async function addCourse(courseData: Omit<Course, 'id' | 'modules'>) {
    try {
        const docRef = await db.collection('courses').add(courseData);
        revalidatePath('/dashboard');
        revalidatePath('/admin');
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding course: ', error);
        return { success: false, error: 'Failed to add course.' };
    }
}

export async function updateCourse(courseId: string, courseData: Partial<Omit<Course, 'id' | 'modules'>>) {
    try {
        await db.collection('courses').doc(courseId).update(courseData);
        revalidatePath('/dashboard');
        revalidatePath('/admin');
        revalidatePath(`/courses/${courseId}`);
        revalidatePath(`/admin/courses/edit/${courseId}`);
        return { success: true };
    } catch (error) {
        console.error('Error updating course: ', error);
        return { success: false, error: 'Failed to update course.' };
    }
}


export async function deleteCourse(courseId: string) {
    try {
        await db.collection('courses').doc(courseId).delete();
        revalidatePath('/dashboard');
        revalidatePath('/admin');
        return { success: true };
    } catch (error) {
        console.error('Error deleting course: ', error);
        return { success: false, error: 'Failed to delete course.' };
    }
}


export async function addModule(courseId: string, moduleData: Omit<Module, 'id' | 'lessons'>) {
    try {
        const docRef = await db.collection('courses').doc(courseId).collection('modules').add(moduleData);
        revalidatePath(`/admin/courses/edit/${courseId}`);
        revalidatePath(`/courses/${courseId}`);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding module: ', error);
        return { success: false, error: 'Failed to add module.' };
    }
}

export async function addLesson(courseId: string, moduleId: string, lessonData: Omit<Lesson, 'id' | 'isCompleted'>) {
    try {
        const docRef = await db.collection('courses').doc(courseId).collection('modules').doc(moduleId).collection('lessons').add({
            ...lessonData,
            isCompleted: false 
        });
        revalidatePath(`/admin/courses/edit/${courseId}`);
        revalidatePath(`/admin/courses/${courseId}/modules/edit/${moduleId}`);
        revalidatePath(`/courses/${courseId}`);
        revalidatePath(`/modules/${moduleId}`);
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error adding lesson: ', error);
        return { success: false, error: 'Failed to add lesson.' };
    }
}
