import React from "react";
import Row from 'react-bootstrap/Row';
import DefinitionModal from '../../components/DefinitionModal';
import BlankModal from '../../components/BlankModal';

import WineCard from "../../components/WineCard";

import "../TopWine/print.css";
import "../TopWine/index.css";

// Dessert wines, amari and other after-dinner drinks:
// every sheet row whose Wine Type is "Dessert"
class index extends React.Component {
    state = {
    }

    handleModalShow = (body, fullScreen) => {
      this.setState({ showModal: true, fullScreen: fullScreen, modalContent: body });
    }
    handleDefinitionShow = (term) => {
        const matched = this.props.state.definitions.find(
            d => d.Name?.toLowerCase() === (term?.Name || term)?.toLowerCase()
        );
        if (matched) {
            this.handleModalShow(<DefinitionModal {...matched} />);
        }
    }
    handleDefinitionClose = () => {
        this.setState({ showModal: false });
    }
  render() {
    const specsFromProps = this.props.state && Array.isArray(this.props.state.specs) ? this.props.state.specs : [];
    if (specsFromProps.length === 0) {
      return <div>Loading...</div>;
    }
    const desserts = specsFromProps.filter(w => (w["Wine Type"] || "").toLowerCase() === "dessert");
        return (
            <>
              <h2 className="p-3">Dessert &amp; Digestivi</h2>
              <Row className="col-12 wine-print">
                {desserts.length === 0 && <p className="p-3">No dessert drinks yet.</p>}
                {desserts.map((data1, index) => (
                    <div className="wine-wrapper col-md-12 col-lg-6 col-sm-12" key={index}>
                      <WineCard
                        wine={data1}
                        index={index}
                        format={this.format}
                        state={this.props.state}
                        specs={specsFromProps}
                        handleDefinitionShow={this.handleDefinitionShow}
                        handleModalClose={this.handleDefinitionClose}
                        handleModalShow={this.handleModalShow}
                        varietals={this.props.state.varietals}
                      />
                    </div>
                ))}
            </Row>

            <BlankModal
              show={this.state.showModal}
              onHide={this.handleDefinitionClose}
              body={this.state.modalContent}
              fullScreen={this.state.fullScreen}
            />
        </>
        )
    }
}

export default index;
