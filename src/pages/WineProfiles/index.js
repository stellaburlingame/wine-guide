import React, { useState } from 'react';
import icons from '../../components/Icons/icons.json';

import './index.css';

const TYPES = [
    { key: 'Italiano', label: 'Rosso Italiano' },
    { key: 'Rosso', label: 'Rosso' },
    { key: 'Bianco', label: 'Bianco' },
    { key: 'Rose', label: 'Rosé' },
    { key: 'Sparkling', label: 'Sparkling' },
];

// Structure columns: JSON value -> short label and shade (0 = lightest, 4 = darkest)
const STRUCTURE = [
    {
        field: 'Body', label: 'Body',
        levels: {
            'light': ['Light', 0],
            'light to medium': ['Lt-Med', 1],
            'medium': ['Med', 2],
            'medium to full': ['Med-Full', 3],
            'full': ['Full', 4],
        },
    },
    {
        field: 'Tannin Level', label: 'Tannin',
        levels: {
            'low': ['Low', 0],
            'medium to low': ['Low-Med', 1],
            'medium': ['Med', 2],
            'medium to high': ['Med-High', 3],
            'high': ['High', 4],
        },
    },
    {
        field: 'Acidity', label: 'Acidity',
        levels: { 'low': ['Low', 0], 'medium': ['Med', 2], 'high': ['High', 4] },
    },
    {
        field: 'Finish', label: 'Finish',
        levels: { 'short': ['Short', 0], 'medium': ['Med', 2], 'long': ['Long', 4] },
    },
];

// Not tasting traits, so they don't get a column
const HIDDEN_TRAITS = ['Vegan', 'Sustainable', 'Bubbly/Sparkling'];
const TRAITS = icons.filter((icon) => !HIDDEN_TRAITS.includes(icon.Type));

// Wording from the original profile sheet; other traits fall back to the icon definition
const TRAIT_NOTES = {
    'Spice': 'Nutmeg, pepper',
    'Herbal': 'Thyme, rosemary, sage',
    'Stone Fruit': 'Apricot, peach, nectarine',
    'Citrus': 'Lemon, orange, zest',
    'Tropical Fruit': 'Pineapple, mango, passion fruit',
    'Silky': 'Smooth, supple texture with fine, soft tannins, often described as polished',
    'Complex': 'A variety of aromatics and layered flavors',
    'Balanced': 'Tannins, acidity, fruit, and alcohol are in harmony',
};
const describeTrait = (icon) => TRAIT_NOTES[icon.Type] || icon.Definition;

const TANNIN_NOTES = [
    ['Smooth', 'Soft and well-integrated. Present but refined'],
    ['Round', 'Full, plush, and mouth-filling. Contributes to a soft texture'],
    ['Firm', 'Noticeable grip and structure. Strong but not harsh'],
    ['Velvety', 'Silky and luxurious in texture. Smooth with an almost plush feel'],
];

// The wine list's print styles set every page to portrait with no margin.
// Rendering this with the page overrides them here only.
const PRINT_PAGE = '@media print { @page { size: landscape; margin: 0.35in; } }';

const hasTrait = (wine, trait) => (wine['Top Icons'] || []).includes(trait);

function formatPrice(price) {
    const value = parseFloat(price);
    return value > 0 ? `$${value}` : '–';
}

function StructureCell({ wine, column }) {
    const value = wine[column.field];
    if (!value) return <td className="wp-empty">–</td>;
    const [label, shade] = column.levels[value.toLowerCase()] || [value, 0];
    return <td className={`wp-level wp-level-${shade}`}>{label}</td>;
}

function WineProfiles({ state }) {
    const [type, setType] = useState('');
    const [traits, setTraits] = useState([]);

    const specs = Array.isArray(state?.specs) ? state.specs : [];
    if (specs.length === 0) return <div>Loading...</div>;

    const toggleTrait = (trait) => setTraits((current) =>
        current.includes(trait) ? current.filter((t) => t !== trait) : [...current, trait]
    );

    const groups = TYPES
        .filter(({ key }) => !type || key === type)
        .map((group) => ({
            ...group,
            wines: specs.filter((wine) =>
                wine['Wine Type'] === group.key && traits.every((trait) => hasTrait(wine, trait))
            ),
        }))
        .filter(({ wines }) => wines.length > 0);

    const columnCount = 3 + STRUCTURE.length + TRAITS.length;

    return (
        <div className="wine-profiles">
            <style>{PRINT_PAGE}</style>
            <h2>Wine Profiles</h2>
            <div className="wp-filters">
                {[{ key: '', label: 'All' }, ...TYPES].map(({ key, label }) => (
                    <button
                        key={key}
                        type="button"
                        aria-pressed={type === key}
                        className={`btn btn-sm ${type === key ? 'btn-dark' : 'btn-outline-dark'}`}
                        onClick={() => setType(key)}
                    >
                        {label}
                    </button>
                ))}
                <button type="button" className="btn btn-sm btn-success" onClick={() => window.print()}>
                    Print
                </button>
            </div>
            {traits.length > 0 && <p className="wp-print-only">Only wines with: {traits.join(' + ')}</p>}
            <p className="wp-hint">
                Tap a flavor heading to show only wines with it. Descriptions are below the table.
                {traits.length > 0 && (
                    <button type="button" className="btn btn-link btn-sm" onClick={() => setTraits([])}>
                        Clear {traits.join(' + ')}
                    </button>
                )}
            </p>
            <div className="wp-scroll" tabIndex={0} role="region" aria-label="Wine profiles table">
                <table className="wp-table">
                    <thead>
                        <tr>
                            <th scope="col" className="wp-name">Wine</th>
                            <th scope="col">Glass</th>
                            <th scope="col">Bottle</th>
                            {STRUCTURE.map(({ field, label }) => <th scope="col" key={field}>{label}</th>)}
                            {TRAITS.map((icon) => (
                                <th scope="col" key={icon.Type} className="wp-trait">
                                    <button
                                        type="button"
                                        title={describeTrait(icon)}
                                        aria-pressed={traits.includes(icon.Type)}
                                        style={traits.includes(icon.Type) ? { backgroundColor: icon.Color, color: '#000' } : undefined}
                                        onClick={() => toggleTrait(icon.Type)}
                                    >
                                        <span className="wp-trait-label">{icon.Type}</span>
                                        <span className="wp-trait-icon" aria-hidden="true">{icon.Icon}</span>
                                    </button>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    {groups.map(({ key, label, wines }) => (
                        <tbody key={key} className={key === 'Bianco' && !type && traits.length === 0 ? 'wp-new-page' : undefined}>
                            <tr className="wp-group">
                                <th scope="colgroup" colSpan={columnCount}><span>{label} ({wines.length})</span></th>
                            </tr>
                            {wines.map((wine, index) => (
                                <tr key={`${wine['Wine Name']}-${index}`}>
                                    <th scope="row" className="wp-name">{wine['Wine Name']}</th>
                                    <td>{formatPrice(wine['Glass_Price'])}</td>
                                    <td>
                                        {(parseFloat(wine['Bottle_Price']) > 0 || !(parseFloat(wine['Half_Bottle_Price']) > 0))
                                            && formatPrice(wine['Bottle_Price'])}
                                        {parseFloat(wine['Half_Bottle_Price']) > 0 && (
                                            <div className="wp-half">{formatPrice(wine['Half_Bottle_Price'])} half</div>
                                        )}
                                    </td>
                                    {STRUCTURE.map((column) => (
                                        <StructureCell key={column.field} wine={wine} column={column} />
                                    ))}
                                    {TRAITS.map((icon) => (hasTrait(wine, icon.Type) ? (
                                        <td key={icon.Type} style={{ backgroundColor: icon.Color }}>
                                            <span role="img" aria-label={icon.Type} title={icon.Type}>{icon.Icon}</span>
                                        </td>
                                    ) : <td key={icon.Type} />))}
                                </tr>
                            ))}
                        </tbody>
                    ))}
                    {groups.length === 0 && (
                        <tbody>
                            <tr><td colSpan={columnCount} className="wp-none">No wines match these filters.</td></tr>
                        </tbody>
                    )}
                </table>
            </div>
            <div className="wp-key">
                <section>
                    <h3>Flavor &amp; Style</h3>
                    <ul>
                        {TRAITS.map((icon) => (
                            <li key={icon.Type}>
                                <span aria-hidden="true">{icon.Icon}</span> <strong>{icon.Type}:</strong> {describeTrait(icon)}
                            </li>
                        ))}
                    </ul>
                </section>
                <section>
                    <h3>Tannins</h3>
                    <p>More of a texture and feel than a specific flavor.</p>
                    <ul>
                        {TANNIN_NOTES.map(([name, note]) => (
                            <li key={name}><strong>{name}:</strong> {note}</li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
}

export default WineProfiles;
