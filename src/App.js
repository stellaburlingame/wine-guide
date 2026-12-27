// import logo from './logo.svg';
import React from "react";
import {
  Routes,
  Route,
  HashRouter
} from "react-router-dom";

import 'bootstrap/dist/css/bootstrap.min.css';


import './App.css';

import { loadWines } from "./utils/wineSheet";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Wine from "./pages/wine";
import TopWine from "./pages/TopWine";
import NewWines from "./pages/NewWine";
import FindYourWine from "./pages/FindYourWine";
import MenuPairings from "./pages/MenuPairings";
import TableOfConents from "./pages/TableOfConents";
import Home from "./pages/home";
import NotFound from "./pages/NotFound";
import WineMenu from "./pages/WineMenu";
import MissingPairings from "./pages/MissingPairings";
import WineProfiles from "./pages/WineProfiles";
import Dessert from "./pages/Dessert";

import Definitions from "./pages/definitions";
import Credits from "./pages/credits";
import { Modal, Button } from 'react-bootstrap';
import WineMapChart from "./pages/WineChart";

class App extends React.Component {
      state = {
    }
    // Add logic to set selectedType and filter by Wine Type based on hash on mount
    componentDidMount() {

      loadWines()
      .then((combinedData) => {
        this.setState({ specs: combinedData });
        // Assign a random background offset class for each wine
        const offsetClasses = ['random-offset-1', 'random-offset-2', 'random-offset-3', 'random-offset-4', 'random-offset-5'];
        const producerOffsetClasses = {};
        combinedData.forEach((wine, idx) => {
          const rand = offsetClasses[Math.floor(Math.random() * offsetClasses.length)];
          producerOffsetClasses[idx] = rand;
        });
        this.setState({ producerOffsetClasses });
      })
      .catch((err) => console.log(err));

      fetch(`${process.env.PUBLIC_URL}/assets/varietals.json`)
      .then(res => res.json())
      .then(data => {
          this.setState({ varietals: data });
      })
      .catch(err => console.log(err));
      fetch(`${process.env.PUBLIC_URL}/assets/definitions.json`)
      .then(res => res.json())
      .then(data => {
          this.setState({ definitions: data });
      })
      .catch(err => console.log(err));
      window.addEventListener('scroll', this.checkScrollTop);
        // --- End hash filter logic for #top ---
        window.addEventListener('scroll', this.checkScrollTop);

        // Listen for service worker update messages
        if ("serviceWorker" in navigator) {
          navigator.serviceWorker.addEventListener("message", (event) => {
            if (event?.data?.type === "APP_SHELL_UPDATED") {
              this.setState({ showUpdateModal: true });
            }
          });
        }

        // New version downloaded and waiting (set up in index.js)
        if (window.waitingServiceWorker) this.showUpdateModal();
        window.addEventListener('swUpdateReady', this.showUpdateModal);
    }

    componentWillUnmount() {
        window.removeEventListener('scroll', this.checkScrollTop);
        window.removeEventListener('swUpdateReady', this.showUpdateModal);
    }

    showUpdateModal = () => {
        this.setState({ showUpdateModal: true });
    }

    // Activates the waiting version; index.js reloads the page once it takes over
    handleUpdate = () => {
        if (window.waitingServiceWorker) {
            window.waitingServiceWorker.postMessage({ type: 'SKIP_WAITING' });
        } else {
            window.location.reload();
        }
    }
    scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    checkScrollTop = () => {
        if (!this.state.showScrollToTop && window.pageYOffset > 400) {
            this.setState({ showScrollToTop: true });
        } else if (this.state.showScrollToTop && window.pageYOffset <= 400) {
            this.setState({ showScrollToTop: false });
        }
    }
  constructor(props) {
    super(props);
    this.state = {
      ageVerified: localStorage.getItem('ageVerified') === 'true',
      specs: undefined,
      producerOffsetClasses: undefined,
      definitions: undefined,
      showUpdateModal: false,
    };
  }

  handleAgeConfirm = () => {
    localStorage.setItem('ageVerified', 'true');
    this.setState({ ageVerified: true });
  };

  render() {
    return (
      <HashRouter>
        <Modal
          show={!this.state.ageVerified}
          backdrop="static"
          keyboard={false}
          centered
        >
          <Modal.Header>
            <Modal.Title>Welcome to the Stella Wine Guide</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            By clicking Enter you verify that you are 21 years of age or older 
          </Modal.Body>
          <Modal.Footer className="p-0 m-0">
            <div style={{width: '100%'}} className="d-grid m-2">
            <Button size="lg" variant="outline-secondary" onClick={this.handleAgeConfirm}>
              Enter
            </Button>
            </div>
          </Modal.Footer>
        </Modal>
        <Modal
          show={this.state.showUpdateModal}
          backdrop="static"
          keyboard={false}
          centered
        >
          <Modal.Header>
            <Modal.Title>Update Available</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            A new version of the Wine Guide is available.
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="primary"
              onClick={this.handleUpdate}
            >
              Update
            </Button>
          </Modal.Footer>
        </Modal>
        <Nav />
        <div className="App col-lg-12 mx-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="wine" element={<Wine state={this.state} />} />
            <Route path="table-of-contents" element={<TableOfConents />} />
            <Route path="find-your-wine" element={<FindYourWine state={this.state} />} />
            <Route path="menu-pairings" element={<MenuPairings state={this.state} />} />
            <Route path="wine-top-picks" element={<TopWine state={this.state}/>} />
            <Route path="new-wines" element={<NewWines state={this.state}/>} />
            <Route path="definitions" element={<Definitions/>} />
            <Route path="credits" element={<Credits state={this.state}/>} />
            <Route path="varietals" element={<WineMapChart state={this.state}/>} />
            <Route path="wine-menu" element={<WineMenu state={this.state}/>} />
            <Route path="missing-pairings" element={<MissingPairings state={this.state}/>} />
            <Route path="wine-profiles" element={<WineProfiles state={this.state} />} />
            <Route path="dessert" element={<Dessert state={this.state} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>

            {this.state.showScrollToTop && (
              <button
                onClick={this.scrollToTop}
                className="scroll-to-top-button"
                style={{
                }}
              >
                ↑ Top
              </button>
            )}
        </div>
        <Footer />
      </HashRouter>
    );
  }
}

export default App;
