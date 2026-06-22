package com.cvr.userproject;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

@Service
public class StudentService {

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    public Student saveStudent(Student student) {
        return repository.save(student);
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Optional<Student> getStudentByRollNo(String rollNo) {
        return repository.findById(rollNo);
    }

    public void deleteStudent(String rollNo) {
        repository.deleteById(rollNo);
    }
    public Student updateStudent(Student student) {
        return repository.save(student);
    }
}