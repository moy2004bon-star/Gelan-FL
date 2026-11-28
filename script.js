/* =========================================================
   GELAN FOOTBALL LEAGUE
   MAIN SCRIPT
========================================================= */

const DATA_KEY = "gelanFLData";

let data = JSON.parse(localStorage.getItem(DATA_KEY)) || {
    upcoming: [],
    results: [],
    live: null
};


/* =========================================================
   SAVE DATA
========================================================= */

function saveData() {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
}


/* =========================================================
   HELPERS
========================================================= */

function cleanType(type) {

    if (!type) return "league";

    return String(type)
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-");
}


function typeLabel(type) {

    const t = cleanType(type);

    if (t === "friendly") return "FRIENDLY";
    if (t === "academy") return "ACADEMY";
    if (t === "legends") return "LEGENDS";

    return "MATCH";
}


function getTeamName(name) {

    if (!name) return "Unknown";

    if (
        name.endsWith(" AC") ||
        name.endsWith(" FC")
    ) {
        return name;
    }

    return name + " AC";
}


function formatDate(date) {

    if (!date) return "Date not available";

    const d = new Date(date);

    if (isNaN(d.getTime())) {
        return date;
    }

    return d.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


function formatShortDate(date) {

    if (!date) return "";

    const d = new Date(date);

    if (isNaN(d.getTime())) {
        return date;
    }

    return d.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}


function escapeHTML(value) {

    if (
        value === undefined ||
        value === null
    ) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================================
   SCORERS
========================================================= */

function getScorers(result) {

    /* New multiple-scorer format */

    if (
        Array.isArray(result.scorers) &&
        result.scorers.length > 0
    ) {
        return result.scorers;
    }


    /* Old scorer format */

    if (result.scorer) {

        const text =
            String(result.scorer).trim();

        if (!text) return [];

        return text
            .split(",")
            .map(item => item.trim())
            .filter(Boolean)
            .map(item => ({
                player: item,
                team: "",
                minute: ""
            }));
    }


    /* Older format */

    if (result.scorerPlayer) {

        return [{
            player: result.scorerPlayer,
            team: result.scorerTeam || "",
            minute: result.scorerMinute || ""
        }];
    }

    return [];
}


function renderScorers(result) {

    const scorers =
        getScorers(result);

    if (!scorers.length) {

        return `
            <div class="no-scorer">
                ⚽ No scorers recorded
            </div>
        `;
    }

    return `
        <div class="result-scorers">

            <div class="result-section-title">
                ⚽ Scorers
            </div>

            ${scorers.map(scorer => {

                let minute = "";

                if (
                    scorer.minute !== undefined &&
                    scorer.minute !== null &&
                    scorer.minute !== ""
                ) {

                    minute = `
                        <span class="goal-minute">
                            ${escapeHTML(scorer.minute)}'
                        </span>
                    `;
                }

                let team = "";

                if (scorer.team) {

                    team = `
                        <span class="scorer-team">
                            ${escapeHTML(
                                getTeamName(scorer.team)
                            )}
                        </span>
                    `;
                }

                return `
                    <div class="scorer-line">

                        <span class="scorer-player">
                            ${escapeHTML(scorer.player)}
                        </span>

                        ${team}

                        ${minute}

                    </div>
                `;

            }).join("")}

        </div>
    `;
}


/* =========================================================
   MAN OF THE MATCH
========================================================= */

function renderManOfMatch(result) {

    const man =
        result.manOfMatch ||
        result.motm ||
        "";

    if (!man) return "";

    return `
        <div class="result-motm">
            🏆 <strong>Man of the Match:</strong>
            ${escapeHTML(man)}
        </div>
    `;
}


/* =========================================================
   UPCOMING MATCHES
========================================================= */

function renderUpcoming() {

    const container =
        document.getElementById("upcomingMatches") ||
        document.getElementById("upcomingList");

    if (!container) return;


    if (
        !data.upcoming ||
        data.upcoming.length === 0
    ) {

        container.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">
                    📅
                </div>

                <h3>
                    No Upcoming Matches
                </h3>

                <p>
                    New matches will appear here.
                </p>

            </div>
        `;

        return;
    }


    container.innerHTML =
        data.upcoming.map(match => {

            return `
                <div class="upcoming-card">

                    <div class="match-type">
                        ${escapeHTML(
                            typeLabel(match.type)
                        )}
                    </div>

                    <div class="upcoming-teams">

                        <div class="upcoming-team">
                            ${escapeHTML(match.home)}
                        </div>

                        <div class="vs">
                            VS
                        </div>

                        <div class="upcoming-team">
                            ${escapeHTML(match.away)}
                        </div>

                    </div>

                    <div class="match-date">
                        📅 ${escapeHTML(
                            match.date || ""
                        )}
                    </div>

                    <div class="match-time">
                        ⏰ ${escapeHTML(
                            match.time || ""
                        )}
                    </div>

                </div>
            `;

        }).join("");
}


/* =========================================================
   NORMAL MATCH RESULTS
========================================================= */

function renderResults() {

    const container =
        document.getElementById("matchResults") ||
        document.getElementById("resultsList");

    if (!container) return;


    const results =
        (data.results || [])
        .filter(
            result =>
                cleanType(result.type) !== "friendly"
        );


    if (!results.length) {

        container.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">
                    🏆
                </div>

                <h3>
                    No Match Results
                </h3>

                <p>
                    Completed matches will appear here.
                </p>

            </div>
        `;

        return;
    }


    container.innerHTML =
        results.map(result => {

            return `
                <div class="result-card">

                    <div class="result-top">

                        <span class="result-type">
                            ${escapeHTML(
                                typeLabel(result.type)
                            )}
                        </span>

                        <span class="result-date">
                            ${escapeHTML(
                                result.date ||
                                formatShortDate(
                                    result.createdAt
                                )
                            )}
                        </span>

                    </div>


                    <div class="result-teams">

                        <div class="result-team">
                            ${escapeHTML(result.home)}
                        </div>

                        <div class="result-score">

                            ${Number(
                                result.homeScore || 0
                            )}

                            <span>-</span>

                            ${Number(
                                result.awayScore || 0
                            )}

                        </div>

                        <div class="result-team">
                            ${escapeHTML(result.away)}
                        </div>

                    </div>


                    ${renderScorers(result)}

                    ${renderManOfMatch(result)}

                </div>
            `;

        }).join("");
}


/* =========================================================
   FRIENDLY RESULTS
   MAIN CARD + SEPARATE MATCH CARDS
========================================================= */

function renderFriendlyResults() {

    const container =
        document.getElementById("friendlyResults") ||
        document.getElementById("friendlyResultList");

    if (!container) return;


    const friendlyResults =
        (data.results || [])
        .filter(
            result =>
                cleanType(result.type) === "friendly"
        );


    /* -----------------------------------------------------
       NO RESULTS
    ----------------------------------------------------- */

    if (!friendlyResults.length) {

        container.innerHTML = `

            <div
                class="friendly-main-card"
                style="cursor:default;"
            >

                <div class="friendly-main-icon">
                    🤝
                </div>

                <div class="friendly-main-info">

                    <h3>
                        Friendly Results
                    </h3>

                    <p>
                        No friendly results yet
                    </p>

                </div>

            </div>

        `;

        return;
    }


    /* -----------------------------------------------------
       GROUP BY DATE
    ----------------------------------------------------- */

    const grouped = {};


    friendlyResults.forEach(result => {

        const date =
            result.date ||
            formatShortDate(
                result.createdAt
            ) ||
            "Unknown Date";


        if (!grouped[date]) {
            grouped[date] = [];
        }


        grouped[date].push(result);

    });


    /* -----------------------------------------------------
       SORT DATES
    ----------------------------------------------------- */

    const dates =
        Object.keys(grouped);


    dates.sort((a, b) => {

        const da = new Date(a);
        const db = new Date(b);


        if (
            !isNaN(da.getTime()) &&
            !isNaN(db.getTime())
        ) {

            return da - db;
        }


        return a.localeCompare(b);
    });


    /* -----------------------------------------------------
       BUILD MATCH CARDS
    ----------------------------------------------------- */

    let cards = "";


    dates.forEach(date => {

        let dateTitle = date;


        const parsed =
            new Date(date);


        if (!isNaN(parsed.getTime())) {

            dateTitle =
                parsed.toLocaleDateString(
                    "en-US",
                    {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    }
                );
        }


        cards += `

            <div class="friendly-date-group">

                <div class="friendly-date-heading">
                    📅 ${escapeHTML(dateTitle)}
                </div>


                <div class="friendly-match-list">

                    ${grouped[date]
                        .map(result => {

                        return `

                            <div
                                class="friendly-result-card"
                            >

                                <div
                                    class="friendly-result-header"
                                >

                                    <span
                                        class="friendly-badge"
                                    >
                                        🤝 FRIENDLY
                                    </span>

                                    <span
                                        class="friendly-time"
                                    >
                                        ${escapeHTML(
                                            result.time || ""
                                        )}
                                    </span>

                                </div>


                                <div
                                    class="friendly-result-teams"
                                >

                                    <div
                                        class="friendly-team"
                                    >
                                        ${escapeHTML(
                                            result.home
                                        )}
                                    </div>


                                    <div
                                        class="friendly-score"
                                    >

                                        ${Number(
                                            result.homeScore || 0
                                        )}

                                        <span>
                                            -
                                        </span>

                                        ${Number(
                                            result.awayScore || 0
                                        )}

                                    </div>


                                    <div
                                        class="friendly-team"
                                    >
                                        ${escapeHTML(
                                            result.away
                                        )}
                                    </div>

                                </div>


                                ${renderScorers(result)}

                                ${renderManOfMatch(result)}

                            </div>

                        `;

                    }).join("")}

                </div>

            </div>

        `;
    });


    /* -----------------------------------------------------
       MAIN CARD
    ----------------------------------------------------- */

    container.innerHTML = `

        <div
            id="friendlyResultsToggle"
            class="friendly-main-card"
            role="button"
            tabindex="0"
        >

            <div class="friendly-main-icon">
                🤝
            </div>


            <div class="friendly-main-info">

                <h3>
                    Friendly Results
                </h3>

                <p>
                    ${friendlyResults.length}
                    completed
                    ${
                        friendlyResults.length === 1
                            ? "match"
                            : "matches"
                    }
                </p>

            </div>


            <div
                class="friendly-main-arrow"
                id="friendlyResultsArrow"
            >
                ›
            </div>

        </div>


        <div
            id="friendlyResultsContent"
            class="friendly-results-content"
            hidden
        >

            ${cards}

        </div>

    `;


    /* -----------------------------------------------------
       TAP EVENT
    ----------------------------------------------------- */

    const button =
        document.getElementById(
            "friendlyResultsToggle"
        );


    const content =
        document.getElementById(
            "friendlyResultsContent"
        );


    const arrow =
        document.getElementById(
            "friendlyResultsArrow"
        );


    if (!button || !content) {
        return;
    }


    function toggle() {

        if (content.hidden) {

            content.hidden = false;

            if (arrow) {

                arrow.style.transform =
                    "rotate(90deg)";
            }

        } else {

            content.hidden = true;

            if (arrow) {

                arrow.style.transform =
                    "rotate(0deg)";
            }
        }
    }


    button.addEventListener(
        "click",
        toggle
    );


    button.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                toggle();
            }
        }
    );
}


/* =========================================================
   LIVE MATCH
========================================================= */

function renderLiveMatch() {

    const container =
        document.getElementById("liveMatch") ||
        document.getElementById("liveMatchContainer");

    if (!container) return;


    if (!data.live) {

        container.innerHTML = `

            <div class="empty-state live-empty">

                <div class="empty-icon">
                    ⚽
                </div>

                <h3>
                    No Live Match
                </h3>

                <p>
                    There is currently no live match.
                </p>

            </div>

        `;

        return;
    }


    const live = data.live;


    const elapsed =
        live.startedAt
            ? Math.floor(
                (Date.now() - live.startedAt)
                / 1000
            )
            : 0;


    const minutes =
        Math.floor(elapsed / 60);


    const seconds =
        elapsed % 60;


    const clock =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");


    container.innerHTML = `

        <div class="live-card">

            <div class="live-header">

                <span class="live-badge">
                    🔴 LIVE
                </span>

                <span class="live-type">
                    ${escapeHTML(
                        typeLabel(live.type)
                    )}
                </span>

            </div>


            <div class="live-clock">
                ${clock}
            </div>


            <div class="live-teams">

                <div class="live-team">
                    ${escapeHTML(live.home)}
                </div>


                <div class="live-score">

                    ${Number(
                        live.homeScore || 0
                    )}

                    <span>-</span>

                    ${Number(
                        live.awayScore || 0
                    )}

                </div>


                <div class="live-team">
                    ${escapeHTML(live.away)}
                </div>

            </div>


            ${
                live.scorer
                    ? `
                        <div class="live-scorer">
                            ⚽ ${escapeHTML(
                                live.scorer
                            )}
                        </div>
                    `
                    : ""
            }


            ${
                live.manOfMatch
                    ? `
                        <div class="live-motm">
                            🏆 ${escapeHTML(
                                live.manOfMatch
                            )}
                        </div>
                    `
                    : ""
            }

        </div>

    `;
}


/* =========================================================
   START MATCH
========================================================= */

function startMatch(
    home,
    away,
    type = "league"
) {

    data.live = {

        home: home,

        away: away,

        type: cleanType(type),

        homeScore: 0,

        awayScore: 0,

        scorer: "",

        manOfMatch: "",

        startedAt: Date.now()
    };


    saveData();

    refreshHomepage();

    showNotification(
        "Match started successfully!"
    );
}


/* =========================================================
   ADD GOAL
========================================================= */

function addGoal(
    team,
    player = ""
) {

    if (!data.live) return;


    if (team === "home") {

        data.live.homeScore =
            Number(
                data.live.homeScore || 0
            ) + 1;
    }


    if (team === "away") {

        data.live.awayScore =
            Number(
                data.live.awayScore || 0
            ) + 1;
    }


    if (player) {

        data.live.scorer =
            player;
    }


    saveData();

    renderLiveMatch();
}


/* =========================================================
   SAVE LIVE INFO
========================================================= */

function saveLiveInfo(
    scorer,
    manOfMatch
) {

    if (!data.live) return;


    data.live.scorer =
        scorer || "";


    data.live.manOfMatch =
        manOfMatch || "";


    saveData();

    renderLiveMatch();
}


/* =========================================================
   STOP MATCH
========================================================= */

function stopMatch() {

    if (!data.live) return;


    const live = data.live;


    const result = {

        id:
            Date.now().toString(36) +
            Math.random()
                .toString(36)
                .slice(2, 7),


        home:
            live.home,


        away:
            live.away,


        homeScore:
            Number(
                live.homeScore || 0
            ),


        awayScore:
            Number(
                live.awayScore || 0
            ),


        type:
            cleanType(live.type),


        scorer:
            live.scorer || "",


        scorerPlayer:
            live.scorer || "",


        scorerTeam:
            "",


        scorerMinute:
            "",


        scorers:
            live.scorers || [],


        manOfMatch:
            live.manOfMatch || "",


        date:
            formatShortDate(
                new Date()
            ),


        time:
            new Date()
                .toLocaleTimeString(
                    "en-US",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                ),


        createdAt:
            Date.now(),


        elapsed:
            live.startedAt
                ? Math.floor(
                    (
                        Date.now() -
                        live.startedAt
                    ) / 1000
                )
                : 0
    };


    data.results.push(result);


    data.live = null;


    saveData();

    refreshHomepage();


    showNotification(
        "Match stopped and result saved!"
    );
}


/* =========================================================
   ADD UPCOMING
========================================================= */

function addUpcoming(
    home,
    away,
    date,
    time,
    type = "friendly"
) {

    data.upcoming.push({

        id:
            Date.now().toString(36) +
            Math.random()
                .toString(36)
                .slice(2, 7),

        home,

        away,

        date,

        time,

        type:
            cleanType(type),

        createdAt:
            Date.now()
    });


    saveData();

    renderUpcoming();


    showNotification(
        "Upcoming match added!"
    );
}


/* =========================================================
   DELETE UPCOMING
========================================================= */

function deleteUpcoming(id) {

    data.upcoming =
        data.upcoming.filter(
            match =>
                String(match.id) !==
                String(id)
        );


    saveData();

    renderUpcoming();


    showNotification(
        "Upcoming match deleted."
    );
}


/* =========================================================
   DELETE RESULT
========================================================= */

function deleteResult(id) {

    data.results =
        data.results.filter(
            result =>
                String(result.id) !==
                String(id)
        );


    saveData();

    renderResults();

    renderFriendlyResults();


    showNotification(
        "Result deleted."
    );
}


/* =========================================================
   RESET ALL DATA
========================================================= */

function resetAllData() {

    data = {

        upcoming: [],

        results: [],

        live: null
    };


    saveData();

    refreshHomepage();


    showNotification(
        "All football data cleared."
    );
}


/* =========================================================
   NOTIFICATION
========================================================= */

function showNotification(message) {

    let notification =
        document.getElementById(
            "gelanNotification"
        );


    if (!notification) {

        notification =
            document.createElement("div");


        notification.id =
            "gelanNotification";


        notification.style.position =
            "fixed";


        notification.style.bottom =
            "20px";


        notification.style.left =
            "50%";


        notification.style.transform =
            "translateX(-50%)";


        notification.style.zIndex =
            "99999";


        notification.style.padding =
            "12px 18px";


        notification.style.borderRadius =
            "12px";


        notification.style.background =
            "#101820";


        notification.style.color =
            "#fff";


        notification.style.border =
            "1px solid rgba(255,255,255,.15)";


        notification.style.boxShadow =
            "0 8px 30px rgba(0,0,0,.4)";


        notification.style.fontSize =
            "14px";


        notification.style.fontWeight =
            "600";


        document.body.appendChild(
            notification
        );
    }


    notification.textContent =
        message;


    notification.style.display =
        "block";


    clearTimeout(
        window.gelanNotificationTimer
    );


    window.gelanNotificationTimer =
        setTimeout(
            () => {

                notification.style.display =
                    "none";

            },
            2500
        );
}


/* =========================================================
   HOMEPAGE REFRESH
========================================================= */

function refreshHomepage() {

    renderLiveMatch();

    renderUpcoming();

    renderFriendlyResults();

    renderResults();
}


/* =========================================================
   GLOBAL API
========================================================= */

window.GelanFL = {

    data,

    startMatch,

    addGoal,

    saveLiveInfo,

    stopMatch,

    addUpcoming,

    deleteUpcoming,

    deleteResult,

    resetAllData,

    renderUpcoming,

    renderResults,

    renderFriendlyResults,

    renderLiveMatch,

    refreshHomepage,

    saveData
};


/* =========================================================
   PAGE START
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        refreshHomepage();


        /* Live clock */

        setInterval(
            function() {

                renderLiveMatch();

            },
            1000
        );


        /*
           Do NOT refresh Friendly Results here.
           Otherwise the opened card would close again.
        */

        setInterval(
            function() {

                renderUpcoming();

                renderResults();

            },
            3000
        );

    }
);