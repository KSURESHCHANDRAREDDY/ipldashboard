import {Component} from 'react'
import {Switch, Route, Link, Redirect} from 'react-router-dom'
import Loader from 'react-loader-spinner'
import './App.css'

const teamsApiUrl = 'https://apis.ccbp.in/ipl'

class App extends Component {
  render() {
    return (
      <Switch>
        <Route exact path="/" component={Home} />
        <Route path="/team-matches/:id" component={TeamMatches} />
        <Route path="/not-found" component={NotFound} />
        <Redirect to="/not-found" />
      </Switch>
    )
  }
}

class Home extends Component {
  state = {teams: [], isLoading: true}

  componentDidMount() {
    this.getTeams()
  }

  getTeams = async () => {
    const response = await fetch(teamsApiUrl)
    if (response.ok) {
      const data = await response.json()
      const updatedData = data.teams.map(each => ({
        id: each.id,
        name: each.name,
        teamImageUrl: each.team_image_url,
      }))
      this.setState({teams: updatedData, isLoading: false})
    }
  }

  render() {
    const {teams, isLoading} = this.state

    return (
      <div className="home-container">
        <div className="header">
          <img
            src="https://assets.ccbp.in/frontend/react-js/ipl-logo-img.png"
            alt="ipl logo"
            className="ipl-logo"
          />
          <h1>IPL Dashboard</h1>
        </div>
        {isLoading ? (
          <div testid="loader">
            <Loader type="Oval" color="#ffffff" height={50} width={50} />
          </div>
        ) : (
          <ul className="teams-list">
            {teams.map(team => (
              <li key={team.id} className="team-card">
                <Link to={`/team-matches/${team.id}`} className="team-link">
                  <img src={team.teamImageUrl} alt={team.name} />
                  <p>{team.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }
}

class TeamMatches extends Component {
  state = {teamData: {}, isLoading: true}

  componentDidMount() {
    this.getTeamMatches()
  }

  getTeamMatches = async () => {
    const {match} = this.props
    const {id} = match.params
    const response = await fetch(`https://apis.ccbp.in/ipl/${id}`)
    if (response.ok) {
      const data = await response.json()
      const updatedData = {
        teamBannerUrl: data.team_banner_url,
        latestMatchDetails: {
          umpires: data.latest_match_details.umpires,
          result: data.latest_match_details.result,
          manOfTheMatch: data.latest_match_details.man_of_the_match,
          id: data.latest_match_details.id,
          date: data.latest_match_details.date,
          venue: data.latest_match_details.venue,
          competingTeam: data.latest_match_details.competing_team,
          competingTeamLogo: data.latest_match_details.competing_team_logo,
          firstInnings: data.latest_match_details.first_innings,
          secondInnings: data.latest_match_details.second_innings,
        },
        recentMatches: data.recent_matches.map(each => ({
          umpires: each.umpires,
          result: each.result,
          manOfTheMatch: each.man_of_the_match,
          id: each.id,
          date: each.date,
          venue: each.venue,
          competingTeam: each.competing_team,
          competingTeamLogo: each.competing_team_logo,
          firstInnings: each.first_innings,
          secondInnings: each.second_innings,
          matchStatus: each.match_status,
        })),
      }
      this.setState({teamData: updatedData, isLoading: false})
    }
  }

  renderLatestMatch = match => (
    <div className="latest-match">
      <p>{match.competingTeam}</p>
      <p>{match.date}</p>
      <p>{match.venue}</p>
      <p>{match.result}</p>
      <img
        src={match.competingTeamLogo}
        alt={`latest match ${match.competingTeam}`}
      />
      <p>{match.firstInnings}</p>
      <p>{match.secondInnings}</p>
      <p>{match.manOfTheMatch}</p>
      {/* FIX: render umpires as single text */}
      <p>{match.umpires}</p>
    </div>
  )

  renderRecentMatch = match => (
    <li key={match.id} className="recent-match-card">
      <img
        src={match.competingTeamLogo}
        alt={`competing team ${match.competingTeam}`}
      />
      <p>{match.competingTeam}</p>
      <p>{match.result}</p>
      <p>{match.matchStatus}</p>
    </li>
  )

  render() {
    const {teamData, isLoading} = this.state
    const {teamBannerUrl, latestMatchDetails, recentMatches} = teamData

    return (
      <div className="team-matches-container">
        {isLoading ? (
          <div testid="loader">
            <Loader type="Oval" color="#ffffff" height={50} width={50} />
          </div>
        ) : (
          <div>
            <img
              src={teamBannerUrl}
              alt="team banner"
              className="team-banner"
            />
            {this.renderLatestMatch(latestMatchDetails)}
            <ul className="recent-matches-list">
              {recentMatches.map(each => this.renderRecentMatch(each))}
            </ul>
          </div>
        )}
      </div>
    )
  }
}

const NotFound = () => (
  <div className="not-found">
    <h1>Page Not Found</h1>
  </div>
)

export default App
