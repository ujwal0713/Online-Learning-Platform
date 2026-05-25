package com.learnhub.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

    @GetMapping({"/", "/home", "/courses", "/my-courses", "/course", "/signin", "/signup", "/admin"})
    public String app() {
        return "index";
    }
}
