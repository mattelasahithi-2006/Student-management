package com.cvr.userproject;

import java.util.List;
import java.util.Optional;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/students")
@CrossOrigin(origins = "*")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    @PostMapping
    public Student saveStudent(@RequestBody Student student) {
        return service.saveStudent(student);
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return service.getAllStudents();
    }

    @GetMapping("/{rollNo}")
    public Optional<Student> getStudent(@PathVariable String rollNo) {
        return service.getStudentByRollNo(rollNo);
    }

    @DeleteMapping("/{rollNo}")
    public void deleteStudent(@PathVariable String rollNo) {
        service.deleteStudent(rollNo);
    }
    @PutMapping
    public Student updateStudent(@RequestBody Student student) {
        return service.updateStudent(student);
    }
}