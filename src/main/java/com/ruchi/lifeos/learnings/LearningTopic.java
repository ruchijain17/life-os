package com.ruchi.lifeos.learnings;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class LearningTopic {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String topic; // e.g. Exception, S3, @Transactional
    private String category; // JAVA, SPRING, SQL, DSA, AWS, SYSTEM DESIGN, FRONTEND, AI
    private String realLifeExample; // Zomato order fails - real life, not company
    @Column(columnDefinition = "text")
    private String myNotes; // In your own words
    @Column(length = 10000)
    private String possibleQuestions; // Topics or questions that may be asked
    private String status; // LEARNED, REVISE, WEAK
    private LocalDate learnedDate;

    // getters + setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getRealLifeExample() { return realLifeExample; }
    public void setRealLifeExample(String realLifeExample) { this.realLifeExample = realLifeExample; }
    public String getMyNotes() { return myNotes; }
    public void setMyNotes(String myNotes) { this.myNotes = myNotes; }
    public String getPossibleQuestions() { return possibleQuestions; }
    public void setPossibleQuestions(String possibleQuestions) { this.possibleQuestions = possibleQuestions; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDate getLearnedDate() { return learnedDate; }
    public void setLearnedDate(LocalDate learnedDate) { this.learnedDate = learnedDate; }
}