/* =========================================================
   GELAN FL — FOOTBALL DATA SYSTEM
========================================================= */

const DATA_KEY = "gelanFLData";

let data = JSON.parse(
    localStorage.getItem(DATA_KEY)
) || {
    upcoming: [],
    results: [],
    live: null
};


/* =========================================================
   SAVE DATA
========================================================= */

function saveData(){

    localStorage.setItem(
        DATA_KEY,
        JSON.stringify(data)
    );

}


/* =========================================================
   TYPE HELPERS
========================================================= */

function cleanType(type){

    return String(type || "")
        .trim()
        .toLowerCase();

}


function typeLabel(type){

    const t = cleanType(type);

    if(t === "friendly"){
        return "Friendly";
    }

    if(t === "academy"){
        return "Academy";
    }

    if(t === "legends"){
        return "Legends";
    }

    return "Match";

}


/* =========================================================
   DATE
========================================================= */

function formatShortDate(date){

    if(!date){
        return "";
    }

    const d = new Date(date);

    if(isNaN(d.getTime())){
        return date;
    }

    return d.toLocaleDateString(
        undefined,
        {
            year:"numeric",
            month:"short",
            day:"numeric"
        }
    );

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value){

    return String(value ?? "")
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;")
        .replace(/'/g,"&#039;");

}


/* =========================================================
   GET SCORERS
========================================================= */

function getScorers(match){

    if(
        Array.isArray(match.scorers) &&
        match.scorers.length
    ){

        return match.scorers;

    }

    if(match.scorer){

        return String(match.scorer)
            .split(",")
            .map(function(player){

                return {
                    player:player.trim(),
                    minute:""
                };

            })
            .filter(function(item){

                return item.player;

            });

    }

    return [];

}


/* =========================================================
   RENDER SCORERS
========================================================= */

function renderScorers(match){

    const scorers =
        getScorers(match);

    if(!scorers.length){
        return "";
    }


    return `

        <div class="match-scorers">

            <div class="match-scorers-title">
                ⚽ Scorers
            </div>

            ${scorers.map(function(item){

                const player =
                    escapeHTML(
                        typeof item === "string"
                        ? item
                        : item.player || ""
                    );

                const minute =
                    escapeHTML(
                        typeof item === "object"
                        ? item.minute || ""
                        : ""
                    );

                return `

                    <div class="match-scorer">

                        <span>
                            ${player}
                        </span>

                        ${
                            minute
                            ? `<span>${minute}'</span>`
                            : ""
                        }

                    </div>

                `;

            }).join("")}

        </div>

    `;

}


/* =========================================================
   MAN OF THE MATCH
========================================================= */

function renderManOfMatch(match){

    if(!match.manOfMatch){
        return "";
    }


    return `

        <div class="match-motm">

            ⭐
            <span>
                Man of the Match:
            </span>

            <strong>
                ${escapeHTML(
                    match.manOfMatch
                )}
            </strong>

        </div>

    `;

}


/* =========================================================
   UPCOMING MATCHES
========================================================= */

function renderUpcoming(){

    const box =
        document.getElementById(
            "upcomingMatches"
        );

    if(!box){
        return;
    }


    const matches =
        data.upcoming || [];


    if(!matches.length){

        box.innerHTML = `

            <div class="gfl-empty">

                <div class="gfl-empty-icon">
                    📅
                </div>

                <h3>
                    No Upcoming Matches
                </h3>

                <p>
                    Upcoming fixtures will appear here.
                </p>

            </div>

        `;

        return;

    }


    box.innerHTML =
        matches.map(function(match){

            return `

                <div class="upcoming-match-card">

                    <div class="upcoming-match-header">

                        <span>
                            ${escapeHTML(
                                typeLabel(
                                    match.type
                                )
                            )}
                        </span>

                        <span>
                            ${escapeHTML(
                                match.date || ""
                            )}
                        </span>

                    </div>


                    <div class="upcoming-match-teams">

                        <strong>
                            ${escapeHTML(
                                match.home ||
                                "Team 1"
                            )}
                        </strong>

                        <span>
                            VS
                        </span>

                        <strong>
                            ${escapeHTML(
                                match.away ||
                                "Team 2"
                            )}
                        </strong>

                    </div>


                    ${
                        match.time
                        ? `
                            <div class="upcoming-match-time">

                                🕐
                                ${escapeHTML(
                                    match.time
                                )}

                            </div>
                        `
                        : ""
                    }

                </div>

            `;

        }).join("");

}


/* =========================================================
   NORMAL MATCH RESULTS
   TOUCHABLE MAIN CARD
========================================================= */

function renderResults(){

    const box =
        document.getElementById(
            "resultsList"
        );

    if(!box){
        return;
    }


    const results =
        (data.results || [])
        .filter(function(result){

            return cleanType(
                result.type
            ) !== "friendly";

        })
        .sort(function(a,b){

            return new Date(
                b.date ||
                b.createdAt ||
                0
            ) -
            new Date(
                a.date ||
                a.createdAt ||
                0
            );

        });


    if(results.length === 0){

        box.innerHTML = `

            <div class="gfl-empty">

                <div class="gfl-empty-icon">
                    🏆
                </div>

                <h3>
                    No Results Yet
                </h3>

                <p>
                    Completed matches will appear here.
                </p>

            </div>

        `;

        return;

    }


    box.innerHTML = `

        <div
            id="matchResultsToggle"
            class="match-results-main-card"
            role="button"
            tabindex="0"
            aria-expanded="false">

            <div class="match-results-icon">
                🏆
            </div>


            <div class="match-results-info">

                <h3>
                    Match Results
                </h3>

                <p>
                    ${results.length}
                    completed
                    ${
                        results.length === 1
                        ? "match"
                        : "matches"
                    }
                </p>

            </div>


            <div
                id="matchResultsArrow"
                class="match-results-arrow">

                ›

            </div>

        </div>


        <div
            id="matchResultsContent"
            class="match-results-content"
            hidden>

            ${renderNormalResultCards(results)}

        </div>

    `;


    const toggle =
        document.getElementById(
            "matchResultsToggle"
        );

    const content =
        document.getElementById(
            "matchResultsContent"
        );

    const arrow =
        document.getElementById(
            "matchResultsArrow"
        );


    if(!toggle || !content){
        return;
    }


    function toggleResults(){

        const isOpen =
            !content.hasAttribute(
                "hidden"
            );


        if(isOpen){

            content.setAttribute(
                "hidden",
                ""
            );

            toggle.setAttribute(
                "aria-expanded",
                "false"
            );

            if(arrow){

                arrow.style.transform =
                    "rotate(0deg)";

            }

        }
        else{

            content.removeAttribute(
                "hidden"
            );

            toggle.setAttribute(
                "aria-expanded",
                "true"
            );

            if(arrow){

                arrow.style.transform =
                    "rotate(90deg)";

            }

        }

    }


    toggle.addEventListener(
        "click",
        toggleResults
    );


    toggle.addEventListener(
        "keydown",
        function(event){

            if(
                event.key === "Enter" ||
                event.key === " "
            ){

                event.preventDefault();

                toggleResults();

            }

        }
    );

}


/* =========================================================
   NORMAL RESULT CARDS
========================================================= */

function renderNormalResultCards(results){

    const groups = {};


    results.forEach(function(result){

        const date =
            result.date ||
            "Unknown Date";


        if(!groups[date]){

            groups[date] = [];

        }


        groups[date].push(result);

    });


    return Object.keys(groups)
        .map(function(date){

            const cards =
                groups[date]
                .map(function(result){

                    const home =
                        escapeHTML(
                            result.home ||
                            "Team 1"
                        );

                    const away =
                        escapeHTML(
                            result.away ||
                            "Team 2"
                        );


                    return `

                        <div class="match-result-card">

                            <div class="match-result-header">

                                <span class="match-result-badge">

                                    ${escapeHTML(
                                        typeLabel(
                                            result.type ||
                                            "match"
                                        )
                                    )}

                                </span>


                                <span class="match-result-time">

                                    ${escapeHTML(
                                        result.time ||
                                        ""
                                    )}

                                </span>

                            </div>


                            <div class="match-result-teams">

                                <div class="match-result-team">

                                    ${home}

                                </div>


                                <div class="match-result-score">

                                    ${Number(
                                        result.homeScore ?? 0
                                    )}

                                    <span>
                                        -
                                    </span>

                                    ${Number(
                                        result.awayScore ?? 0
                                    )}

                                </div>


                                <div class="match-result-team">

                                    ${away}

                                </div>

                            </div>


                            ${renderScorers(result)}

                            ${renderManOfMatch(result)}

                        </div>

                    `;

                })
                .join("");


            return `

                <div class="match-date-group">

                    <div class="match-date-heading">

                        📅
                        ${escapeHTML(
                            formatShortDate(
                                date
                            )
                        )}

                    </div>


                    <div class="match-result-list">

                        ${cards}

                    </div>

                </div>

            `;

        })
        .join("");

}


/* =========================================================
   FRIENDLY RESULTS
   CARD-BY-CARD STYLE
========================================================= */

function renderFriendlyResults(){

    const box =
        document.getElementById(
            "friendlyResults"
        );

    if(!box){
        return;
    }


    const results =
        (data.results || [])
        .filter(function(result){

            return cleanType(
                result.type
            ) === "friendly";

        })
        .sort(function(a,b){

            return new Date(
                b.date ||
                b.createdAt ||
                0
            ) -
            new Date(
                a.date ||
                a.createdAt ||
                0
            );

        });


    if(results.length === 0){

        box.innerHTML = `

            <div class="gfl-empty">

                <div class="gfl-empty-icon">
                    🤝
                </div>

                <h3>
                    No Friendly Results
                </h3>

                <p>
                    Completed Friendly matches
                    will appear here.
                </p>

            </div>

        `;

        return;

    }


    box.innerHTML =
        renderFriendlyResultCards(
            results
        );

}


/* =========================================================
   FRIENDLY RESULT CARDS
   SEPARATED BY DATE
========================================================= */

function renderFriendlyResultCards(results){

    const groups = {};


    results.forEach(function(result){

        const date =
            result.date ||
            "Unknown Date";


        if(!groups[date]){

            groups[date] = [];

        }


        groups[date].push(result);

    });


    return Object.keys(groups)
        .map(function(date){

            const cards =
                groups[date]
                .map(function(result){

                    const home =
                        escapeHTML(
                            result.home ||
                            "Team 1"
                        );

                    const away =
                        escapeHTML(
                            result.away ||
                            "Team 2"
                        );


                    return `

                        <div class="friendly-result-card">

                            <div class="friendly-result-top">

                                <span class="friendly-result-label">

                                    🤝 FRIENDLY

                                </span>


                                ${
                                    result.time
                                    ? `
                                        <span class="friendly-result-time">

                                            ${escapeHTML(
                                                result.time
                                            )}

                                        </span>
                                    `
                                    : ""
                                }

                            </div>


                            <div class="friendly-result-teams">

                                <div class="friendly-result-team home">

                                    <strong>
                                        ${home}
                                    </strong>

                                </div>


                                <div class="friendly-result-score">

                                    <span>
                                        ${Number(
                                            result.homeScore ?? 0
                                        )}
                                    </span>

                                    <b>
                                        -
                                    </b>

                                    <span>
                                        ${Number(
                                            result.awayScore ?? 0
                                        )}
                                    </span>

                                </div>


                                <div class="friendly-result-team away">

                                    <strong>
                                        ${away}
                                    </strong>

                                </div>

                            </div>


                            ${renderScorers(result)}

                            ${renderManOfMatch(result)}

                        </div>

                    `;

                })
                .join("");


            return `

                <div class="friendly-date-group">

                    <div class="friendly-date-heading">

                        📅
                        ${escapeHTML(
                            formatShortDate(
                                date
                            )
                        )}

                    </div>


                    <div class="friendly-result-list">

                        ${cards}

                    </div>

                </div>

            `;

        })
        .join("");

}


/* =========================================================
   LIVE MATCH
========================================================= */

function renderLiveMatch(){

    const box =
        document.getElementById(
            "liveMatchBox"
        );

    if(!box){
        return;
    }


    const match =
        data.live;


    if(!match){

        box.innerHTML = `

            <div class="gfl-empty">

                <div class="gfl-empty-icon">
                    ⚽
                </div>

                <h3>
                    No Live Match
                </h3>

                <p>
                    A live match will appear here.
                </p>

            </div>

        `;

        return;

    }


    const home =
        escapeHTML(
            match.home ||
            "Team 1"
        );

    const away =
        escapeHTML(
            match.away ||
            "Team 2"
        );


    box.innerHTML = `

        <div class="live-match-display">

            <div class="live-match-status">

                <span class="gfl-live-dot"></span>

                LIVE

            </div>


            <div class="live-match-teams">

                <div class="live-team">

                    <strong>
                        ${home}
                    </strong>

                    <span>
                        ${Number(
                            match.homeScore || 0
                        )}
                    </span>

                </div>


                <div class="live-vs">
                    -
                </div>


                <div class="live-team">

                    <strong>
                        ${away}
                    </strong>

                    <span>
                        ${Number(
                            match.awayScore || 0
                        )}
                    </span>

                </div>

            </div>


            ${
                match.minute
                ? `
                    <div class="live-match-minute">

                        ${escapeHTML(
                            match.minute
                        )}

                    </div>
                `
                : ""
            }


            ${renderScorers(match)}

            ${renderManOfMatch(match)}

        </div>

    `;

}


/* =========================================================
   START MATCH
========================================================= */

function startMatch(home, away){

    data.live = {

        id:Date.now(),

        home:home,

        away:away,

        homeScore:0,

        awayScore:0,

        minute:"",

        scorers:[],

        startedAt:Date.now()

    };


    saveData();

    renderLiveMatch();

    showNotification(
        "Live match started"
    );

}


/* =========================================================
   ADD GOAL
========================================================= */

function addGoal(
    team,
    player,
    minute
){

    if(!data.live){
        return;
    }


    if(team === "home"){

        data.live.homeScore =
            Number(
                data.live.homeScore || 0
            ) + 1;

    }


    if(team === "away"){

        data.live.awayScore =
            Number(
                data.live.awayScore || 0
            ) + 1;

    }


    if(player){

        if(!Array.isArray(
            data.live.scorers
        )){

            data.live.scorers = [];

        }


        data.live.scorers.push({

            player:player,

            minute:minute || ""

        });

    }


    saveData();

    renderLiveMatch();

}


/* =========================================================
   SAVE LIVE INFO
========================================================= */

function saveLiveInfo(
    home,
    away,
    homeScore,
    awayScore,
    minute,
    scorers
){

    if(!data.live){

        data.live = {

            id:Date.now(),

            startedAt:Date.now()

        };

    }


    data.live.home =
        home;

    data.live.away =
        away;

    data.live.homeScore =
        Number(
            homeScore || 0
        );

    data.live.awayScore =
        Number(
            awayScore || 0
        );

    data.live.minute =
        minute || "";

    data.live.scorers =
        Array.isArray(scorers)
        ? scorers
        : [];


    saveData();

    renderLiveMatch();

}


/* =========================================================
   STOP MATCH
========================================================= */

function stopMatch(){

    if(!data.live){
        return;
    }


    const match =
        data.live;


    data.results.push({

        id:Date.now(),

        home:
            match.home ||
            "Team 1",

        away:
            match.away ||
            "Team 2",

        homeScore:
            Number(
                match.homeScore || 0
            ),

        awayScore:
            Number(
                match.awayScore || 0
            ),

        type:
            match.type ||
            "match",

        date:
            match.date ||
            new Date()
                .toISOString()
                .split("T")[0],

        time:
            match.time ||
            new Date()
                .toLocaleTimeString(
                    [],
                    {
                        hour:"2-digit",
                        minute:"2-digit"
                    }
                ),

        scorers:
            Array.isArray(
                match.scorers
            )
            ? match.scorers
            : [],

        scorer:
            getScorers(match)
                .map(function(item){

                    return typeof item === "string"
                        ? item
                        : item.player || "";

                })
                .join(", "),

        manOfMatch:
            match.manOfMatch ||
            "",

        createdAt:
            Date.now()

    });


    data.live = null;


    saveData();

    renderLiveMatch();

    renderResults();

    renderFriendlyResults();

    showNotification(
        "Match stopped and result saved"
    );

}


/* =========================================================
   ADD UPCOMING
========================================================= */

function addUpcoming(match){

    if(!match){
        return;
    }


    if(!Array.isArray(
        data.upcoming
    )){

        data.upcoming = [];

    }


    data.upcoming.push({

        id:
            match.id ||
            Date.now(),

        home:
            match.home ||
            "",

        away:
            match.away ||
            "",

        date:
            match.date ||
            "",

        time:
            match.time ||
            "",

        type:
            match.type ||
            "match"

    });


    saveData();

    renderUpcoming();

    showNotification(
        "Upcoming match added"
    );

}


/* =========================================================
   DELETE UPCOMING
========================================================= */

function deleteUpcoming(id){

    data.upcoming =
        (data.upcoming || [])
        .filter(function(match){

            return String(match.id) !==
                   String(id);

        });


    saveData();

    renderUpcoming();

    showNotification(
        "Upcoming match deleted"
    );

}


/* =========================================================
   DELETE RESULT
========================================================= */

function deleteResult(id){

    data.results =
        (data.results || [])
        .filter(function(result){

            return String(result.id) !==
                   String(id);

        });


    saveData();

    renderResults();

    renderFriendlyResults();

    showNotification(
        "Result deleted"
    );

}


/* =========================================================
   RESET ALL DATA
========================================================= */

function resetAllData(){

    data = {

        upcoming:[],

        results:[],

        live:null

    };


    saveData();

    refreshHomepage();

    showNotification(
        "All football data cleared"
    );

}


/* =========================================================
   NOTIFICATION
========================================================= */

function showNotification(message){

    let notification =
        document.getElementById(
            "gflNotification"
        );


    if(!notification){

        notification =
            document.createElement(
                "div"
            );

        notification.id =
            "gflNotification";


        notification.style.position =
            "fixed";

        notification.style.left =
            "50%";

        notification.style.bottom =
            "25px";

        notification.style.transform =
            "translateX(-50%)";

        notification.style.zIndex =
            "999999";

        notification.style.padding =
            "12px 18px";

        notification.style.borderRadius =
            "12px";

        notification.style.background =
            "#071b16";

        notification.style.border =
            "1px solid rgba(0,255,157,.3)";

        notification.style.color =
            "#fff";

        notification.style.fontSize =
            "12px";

        notification.style.fontWeight =
            "800";

        notification.style.boxShadow =
            "0 10px 30px rgba(0,0,0,.4)";


        document.body.appendChild(
            notification
        );

    }


    notification.textContent =
        message;


    notification.style.opacity =
        "1";


    clearTimeout(
        notification._timer
    );


    notification._timer =
        setTimeout(function(){

            notification.style.opacity =
                "0";

        },2200);

}


/* =========================================================
   REFRESH EVERYTHING
========================================================= */

function refreshHomepage(){

    renderUpcoming();

    renderResults();

    renderFriendlyResults();

    renderLiveMatch();

}


/* =========================================================
   PUBLIC GELAN FL API
========================================================= */

window.GelanFL = {

    data:data,

    saveData:saveData,

    renderUpcoming:
        renderUpcoming,

    renderResults:
        renderResults,

    renderFriendlyResults:
        renderFriendlyResults,

    renderLiveMatch:
        renderLiveMatch,

    startMatch:
        startMatch,

    addGoal:
        addGoal,

    saveLiveInfo:
        saveLiveInfo,

    stopMatch:
        stopMatch,

    addUpcoming:
        addUpcoming,

    deleteUpcoming:
        deleteUpcoming,

    deleteResult:
        deleteResult,

    resetAllData:
        resetAllData,

    refreshHomepage:
        refreshHomepage

};


/* =========================================================
   PAGE START
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function(){

        refreshHomepage();


        setInterval(
            function(){

                renderLiveMatch();

                renderUpcoming();

            },
            3000
        );

    }
);