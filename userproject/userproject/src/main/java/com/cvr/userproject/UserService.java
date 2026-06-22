package com.cvr.userproject;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository repository;

    public User saveUser(User user) {
        return repository.save(user);
    }

    public User login(String email, String password) {
        // Use .orElse(null) to handle the Optional return type
        return repository.findByEmailAndPassword(email, password).orElse(null);
    }
}
