import { useState } from "react";

export const useForm = (initialForm = {}) => {
  const [formState, setFormState] = useState(initialForm);

  const onInputChange = ({ target }) => {
    // console.log(target)
    // console.log("FORMSTATE", formState)
    const { name, value } = target;
    setFormState({
      ...formState,
      [name]: value,
    });
    //console.log("campo test", name)
  };

  const onResetForm = () => {
    setFormState(initialForm);
  };

  const onLoadForm = (formLoad) => {
    setFormState(formLoad);
  };

  return {
    ...formState,
    formState,
    onInputChange,
    onResetForm,
    onLoadForm,
  };
};
