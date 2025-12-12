const PersonList = ({ persons, onChange, selectedPersons }) => {
  return (
    <ul className="space-y-4">
      <li key={persons.id}>
        <label>
          <input
            type="checkbox"
            checked={selectedPersons?.includes(persons)}
            onChange={() => onChange(persons)}
          />{" "}
          {persons.first_name} {/* Assuming person has a 'name' property */}
        </label>
      </li>
    </ul>
  );
};

export default PersonList;
