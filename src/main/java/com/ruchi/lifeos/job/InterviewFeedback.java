package com.ruchi.lifeos.job;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class InterviewFeedback {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String company; // Company A
    private LocalDate interviewDate;
    private String round; // HR, Tech 1, Tech 2
    @Column(columnDefinition = "text")
    private String interviewProcess;
    @Column(columnDefinition = "text")
    private String quickNotes;
    @Column(columnDefinition = "text")
    private String questionsAsked; // What was asked - in your words
    @Column(columnDefinition = "text")
    private String whatIMissed; // What I forgot - e.g. compile time
    @Column(columnDefinition = "text")
    private String whatILearned; // What to do next time
    private String howIFelt; // Free, blank, nervous, confident - for novel
    @Column(columnDefinition = "text")
    private String nextAction;

    // getters + setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public LocalDate getInterviewDate() { return interviewDate; }
    public void setInterviewDate(LocalDate interviewDate) { this.interviewDate = interviewDate; }
    public String getRound() { return round; }
    public void setRound(String round) { this.round = round; }
    public String getInterviewProcess() { return interviewProcess; }
    public void setInterviewProcess(String interviewProcess) { this.interviewProcess = interviewProcess; }
    public String getQuickNotes() { return quickNotes; }
    public void setQuickNotes(String quickNotes) { this.quickNotes = quickNotes; }
    public String getQuestionsAsked() { return questionsAsked; }
    public void setQuestionsAsked(String questionsAsked) { this.questionsAsked = questionsAsked; }
    public String getWhatIMissed() { return whatIMissed; }
    public void setWhatIMissed(String whatIMissed) { this.whatIMissed = whatIMissed; }
    public String getWhatILearned() { return whatILearned; }
    public void setWhatILearned(String whatILearned) { this.whatILearned = whatILearned; }
    public String getHowIFelt() { return howIFelt; }
    public void setHowIFelt(String howIFelt) { this.howIFelt = howIFelt; }
    public String getNextAction() { return nextAction; }
    public void setNextAction(String nextAction) { this.nextAction = nextAction; }
}