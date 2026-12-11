$(document).ready(function () {

    let allQuestions = [];
    let questions = [];
    let currentQuestion = 0;
    let score = 0;
    let answered = false;
    let finished = false;

    // Shuffle an array randomly
    function shuffleArray(array) {
        return [...array].sort(() => Math.random() - 0.5);
    }

    // Load quiz data from data.json
    async function fetchData() {
        try {
            const response = await fetch("./data.json");

            if (!response.ok) {
                throw new Error("Could not load quiz data");
            }

            return await response.json();

        } catch (error) {
            console.error("Error loading questions:", error);
            $("#feedback").text(
                "Unable to load the quiz. Please check data.json."
            );
            return [];
        }
    }

    // Start or restart the game
    async function startGame() {

        if (allQuestions.length === 0) {
            allQuestions = await fetchData();
        }

        if (allQuestions.length < 4) {
            $("#feedback").text(
                "Please add at least four dishes to data.json."
            );
            return;
        }

        questions = shuffleArray(allQuestions);
        currentQuestion = 0;
        score = 0;
        answered = false;
        finished = false;

        $("#answer-section").show();
        $(".answer-section").show();
        $(".food-section").show();

        $("#feedback").text("");
        $("#nxt-btn").text("Next Question");
        $("#nxt-btn").prop("disabled", true);

        loadQuestion();
    }

    // Display a question
    function loadQuestion() {

        answered = false;

        const question = questions[currentQuestion];

        $("#dish-name").text(question.dish);

        $("#dish-image")
            .attr("src", question.image)
            .attr("alt", question.dish)
            .removeAttr("hidden")
            .show();

        $("#progress").text(
            "Question " + (currentQuestion + 1) +
            " of " + questions.length
        );

        $("#score").text("Score: " + score);

        $("#feedback").text("");

        $("#nxt-btn").prop("disabled", true);

        const correctAnswer = question.country;

        // Get three different incorrect countries
        const incorrectAnswers = allQuestions
            .filter(item => item.country !== correctAnswer)
            .map(item => item.country);

        const wrongChoices = shuffleArray(incorrectAnswers).slice(0, 3);

        // Combine correct and incorrect answers
        const options = shuffleArray([
            correctAnswer,
            ...wrongChoices
        ]);

        // Display four answer choices
        $(".opt").each(function (index) {

            $(this)
                .text(options[index])
                .attr("data-answer", options[index])
                .removeClass("correct-ans wrong-ans")
                .prop("disabled", false);

        });
    }

    // Check the selected answer
    $(".ans-btn").on("click", function () {

        if (answered || finished) return;

        answered = true;

        const selectedAnswer = $(this).attr("data-answer");
        const correctAnswer = questions[currentQuestion].country;

        $(".ans-btn").prop("disabled", true);

        if (selectedAnswer === correctAnswer) {

            score++;

            $(this).addClass("correct-ans");

            $("#feedback").text("Correct! Well done! 🎉");

        } else {

            $(this).addClass("wrong-ans");

            $("#feedback").text(
                "Not quite! The correct answer is " +
                correctAnswer + "."
            );

            // Highlight the correct answer
            $(".ans-btn").each(function () {

                if ($(this).attr("data-answer") === correctAnswer) {
                    $(this).addClass("correct-ans");
                }

            });
        }

        $("#score").text("Score: " + score);

        $("#nxt-btn").prop("disabled", false);

        if (currentQuestion === questions.length - 1) {
            $("#nxt-btn").text("See Results");
        } else {
            $("#nxt-btn").text("Next Question");
        }

    });

    // Move to next question or show final results
    $("#nxt-btn").on("click", function () {

        if (finished) {
            startGame();
            return;
        }

        if (!answered) return;

        currentQuestion++;

        if (currentQuestion < questions.length) {

            loadQuestion();

        } else {

            showResults();

        }

    });

    // Display final score
    function showResults() {

        finished = true;

        $(".food-section").hide();
        $(".answer-section").hide();

        $("#progress").text("Quiz complete!");

        $("#score").text("Final score: " + score +
            " / " + questions.length);

        let message = "";

        if (score === questions.length) {
            message = "Perfect score! You're a food expert! 🏆";
        } else if (score >= 10) {
            message = "Excellent work! You know your world cuisine! 🌍";
        } else if (score >= 5) {
            message = "Good effort! Keep exploring the world of food!";
        } else {
            message = "Keep practising! There are so many delicious dishes to discover!";
        }

        $("#feedback").text(
            message + " You scored " + score +
            " out of " + questions.length + "."
        );

        $("#nxt-btn").text("Play Again");
        $("#nxt-btn").prop("disabled", false);
        $("#nxt-btn").show();

    }

    // Begin the quiz
    startGame();

});
